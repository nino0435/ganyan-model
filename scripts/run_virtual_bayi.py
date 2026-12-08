#!/usr/bin/env python3
"""Sanal ganyan bayisi — canlı veriyle 15 kumarbazı paper-trade eder (gerçek para yok).

Yedi paralel iz:
  - Track A-v7/v8/v9/v10 ("A_kapanis_v7", "A_kapanis_v8", "A_kapanis_v9", "A_kapanis_v10"):
    kapanışa yakın AGF + ilgili canlı modelin (v7_tcjp, v8_an, v9_kssb, v10_hlb) due_max_min<=8dk
    penceresindeki predictions_v5 satırları kullanılır; ek model çağrısı yok. İstisna Altılı: kupon ilk
    ayaktan önce alındığı için yalnız ilk ayak saatine kadarki AGF/tahmin görülür (Altılı Ayşe'ye sonraki
    ayakların tahmini o saatte henüz olmadığından A izlerinde kupon kurulamaz; Kuponcu Kemal AGF ile oynar).
  - Track B ("B_sabah_fund06"): günün ilk AGF'si + fund_06 (forward_v5.py --due-max-min çok büyük
    verilerek ayrı bir çıktı db'sine (--out) tek seferlik, günün tüm koşuları için erken tahmin
    yazdırılır; bu, normal canlı akıştaki predictions_v5'i ETKİLEMEZ).
  - Track B-v10 ("B_sabah_v10"): aynı sabah çalışması, v10_hlb ile (WhatsApp kuponunun varsayılan izi). Akşam
    hipodromunun altılı ve çoklu kuponları sabah değil, ilk koşusuna 60 dk kala kesilir (place-late).
  - Track C ("C_canli_v10"): koşular sürerken, v10 tahmini yeni yazılan her koşu için tekil bahis tavsiyesi
    (ganyan/plase/ikili/sıralı/üçlü; altılı ve çifte yok, Bitik günde ilk 6 koşu).

Diğer türler (3'lü–7'li ganyan, 7'li plase, plase ikili, sıralı 5'li, tabela; ganyan/kumarbaz_extra.py) yalnız
B-v10 izinde oynanır ve kasaya yazılmaz.

Altılı Ayşe / Kuponcu Kemal: hangi 6 koşunun altılı olduğu artık TJK'nın PROGRAM CSV'sindeki
"X. 6'LI GANYAN Bu koşudan başlar" satırından koşu öncesinde biliniyor (ganyan/parse_program.py,
`altili` tablosuna legs/payout=NULL olarak önceden yazılır; sonuç geldiğinde aynı satır güncellenir).

Alt komutlar:
  place-b  : sabah erken fund_06 koşusunu (forward_v5.py) çalıştırıp 15 kumarbazın seçimini kaydet.
  place-late : akşam hipodromunun altılı/çoklu kuponlarını ilk koşuya 60 dk kala taze AGF ve v10 ile kaydet.
  place-live : v10 tahmini yeni yazılmış, henüz başlamamış koşular için canlı tavsiyeleri kaydet.
  place-a  : günün (zaten üretilmiş) v7/v8/v9/v10 kapanış tahminlerinden 4 Track A izinin bahislerini kaydet.
  settle   : sonuçlanmış koşuların bekleyen bahislerini gerçek ödemeyle kapat.
  live-results : gün içinde biten koşuların TJK sonucunu çekip yaz ve settle et (sayfadaki tuttu/tutmadı).
  report   : state/VIRTUAL_BAYI.md yaz (üstte model bazlı özet, altta her iz x kumarbaz: kasa, bahis, isabet).

Kumarbaz kuralları: docs/KUMARBAZ_BULGULAR.md.
"""
import argparse
import datetime
import json
import os
import sqlite3
import subprocess
import sys
import time
import zlib
from pathlib import Path
from zoneinfo import ZoneInfo

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))

from ganyan.db import upsert_results  # noqa: E402
from ganyan.kumarbaz_extra import (  # noqa: E402
    COUPON_TYPES, EXTRA_TYPES, LABELS, LATE_MIN, city_of, evening_cities, extra_picks, settle_extra,
)
from ganyan.kumarbaz_personas import (  # noqa: E402
    ALTILI_PERSONAS, BANK0, BASE, BET, MIN_BET, PERSONAS, UNIT,
    AltiliGroup, DayRace, combos_of, paid, parse_combo, stake_tl,
)
from ganyan.parse_results import parse_results_file  # noqa: E402
from ganyan.tjk import get as tjk_get, results_csv_url  # noqa: E402

VB_SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS vb_bets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track TEXT NOT NULL,
    persona TEXT NOT NULL,
    race_id TEXT NOT NULL,
    bet_type TEXT NOT NULL,
    combo TEXT NOT NULL,
    stake_tl REAL NOT NULL,
    p_model REAL,
    p_agf REAL,
    placed_at TEXT NOT NULL,
    settled INTEGER NOT NULL DEFAULT 0,
    win INTEGER,
    payout_tl REAL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_vb_bets_unique ON vb_bets(track, persona, race_id, bet_type);
"""

TRACK_A_MODELS = (
    ("A_kapanis_v7", "v7_tcjp", "Track A-v7 (kapanış + v7_tcjp)", "A-v7"),
    ("A_kapanis_v8", "v8_an", "Track A-v8 (kapanış + v8_an)", "A-v8"),
    ("A_kapanis_v9", "v9_kssb", "Track A-v9 (kapanış + v9_kssb)", "A-v9"),
    ("A_kapanis_v10", "v10_hlb", "Track A-v10 (kapanış + v10_hlb)", "A-v10"),
)
TRACK_B = ("B_sabah_fund06", "fund_06", "Track B (sabah + fund_06)", "B-sabah")
TRACK_B_V10 = ("B_sabah_v10", "v10_hlb", "Track B-v10 (sabah + v10_hlb)", "B-v10")
MORNING_TRACKS = (TRACK_B, TRACK_B_V10)
TRACK_LIVE = ("C_canli_v10", "v10_hlb", "Track C (canlı + v10_hlb)", "C-canlı")
ALL_TRACKS = TRACK_A_MODELS + MORNING_TRACKS + (TRACK_LIVE,)
LIVE_BET_TYPES = ("ganyan", "plase", "ikili", "sirali", "uclu")
LIVE_BITIK_RACES = 6
LATE_GUARD_MIN = 13       # place-late ~4 dk sürer; canlı tahmin koşuya 8 dk kala başlar, geciktirilmemeli


def ensure_schema(conn):
    conn.executescript(VB_SCHEMA_SQL)
    conn.commit()


def _has_predictions(pred_conn, date_str, model_version):
    """Belirtilen tarih ve model için predictions_v5 içinde en az bir satır var mı?"""
    try:
        return (
            pred_conn.execute(
                "SELECT 1 FROM predictions_v5 WHERE model_version = ? AND race_id LIKE ? LIMIT 1",
                (model_version, f"{date_str}%"),
            ).fetchone()
            is not None
        )
    except sqlite3.OperationalError:
        return False


def _open(path):
    os.makedirs(os.path.dirname(str(path)) or ".", exist_ok=True)
    conn = sqlite3.connect(str(path), timeout=30)
    conn.execute("PRAGMA busy_timeout=30000")
    return conn


# ----------------------------------------------------------------------------- günü kur
def _field(main_conn, date_str):
    """{race_id: [(prog_no, horse_key)]}: iptal olmayan, çekilmemiş koşucular."""
    rows = main_conn.execute(
        """
        SELECT ru.race_id, ru.prog_no, ru.horse_key
        FROM runners ru JOIN races r USING(race_id)
        WHERE r.date = ? AND COALESCE(r.status, '') != 'cancelled' AND COALESCE(ru.scratched, 0) = 0
          AND ru.prog_no IS NOT NULL
        """,
        (date_str,),
    ).fetchall()
    out = {}
    for rid, prog_no, hk in rows:
        out.setdefault(rid, []).append((int(prog_no), hk))
    return out


def _agf_snapshot_map(main_conn, date_str, which="max", cutoff=None):
    """{(race_id, prog_no): (agf_pct, ganyan_live)} — which='max': en son (kapanışa yakın), 'min': en ilk (sabah).

    cutoff (ISO, +03:00; captured_at ile aynı biçim): yalnız o ana kadar alınmış kayıtlar.
    """
    agg = "MAX" if which == "max" else "MIN"
    before = "AND s2.captured_at <= ?" if cutoff else ""
    rows = main_conn.execute(
        f"""
        SELECT s.race_id, s.prog_no, s.agf_pct, s.ganyan_live
        FROM agf_snapshots s
        JOIN (
            SELECT race_id, prog_no, {agg}(captured_at) AS cap
            FROM agf_snapshots s2 JOIN races r2 USING(race_id)
            WHERE r2.date = ? {before}
            GROUP BY race_id, prog_no
        ) m ON m.race_id = s.race_id AND m.prog_no = s.prog_no AND m.cap = s.captured_at
        """,
        (date_str, cutoff) if cutoff else (date_str,),
    ).fetchall()
    return {(rid, int(pno)): (agf, gl) for rid, pno, agf, gl in rows}


def build_day(main_conn, pred_conn, date_str, model_version, snap_which, cutoff=None):
    """DayRace listesi: predictions_v5 (pred_conn, model_version) + agf_snapshots (main_conn, snap_which).

    cutoff verilirse yalnız o ana kadar var olan AGF kaydı ve tahmin görülür (yoksa NaN). Saha (çekilen
    atlar) yine günün son halidir: cutoff'tan sonra çekilen at da listede yoktur.
    """
    field = _field(main_conn, date_str)
    snaps = _agf_snapshot_map(main_conn, date_str, which=snap_which, cutoff=cutoff)
    preds = pred_conn.execute(
        "SELECT race_id, prog_no, p_win FROM predictions_v5 WHERE model_version = ? AND race_id LIKE ?"
        + (" AND created_at <= ?" if cutoff else ""),
        (model_version, f"{date_str}%") + ((cutoff,) if cutoff else ()),
    ).fetchall()
    p_by = {(rid, int(pno)): float(p) for rid, pno, p in preds}

    races_meta = main_conn.execute(
        "SELECT race_id, post_time FROM races WHERE date = ? ORDER BY post_time, race_id", (date_str,)
    ).fetchall()

    day = []
    for rid, _post_time in races_meta:
        progs = sorted(p[0] for p in field.get(rid, []))
        if not progs:
            continue
        p_arr, agf_raw, odds = [], [], []
        for pno in progs:
            p_arr.append(p_by.get((rid, pno), float("nan")))
            agf, gl = snaps.get((rid, pno), (float("nan"), float("nan")))
            agf_raw.append(agf if agf is not None else float("nan"))
            odds.append(gl if gl is not None else float("nan"))
        s = sum(x for x in agf_raw if x == x and x > 0)   # NaN-safe toplam
        agfp = [(x / s if (s and x == x) else float("nan")) for x in agf_raw]
        if snap_which == "min":    # sabah ganyan havuzu neredeyse boş: canlı oran yerine AGF payının karşılığı (Kelly'deki 0,70)
            odds = [0.70 / max(x, 0.003) if x == x else x for x in agfp]
        day.append(DayRace(rid, progs, p_arr, agfp, odds))
    return day


# ----------------------------------------------------------------------------- place
def _insert_picks(conn, track, picks, now_iso, replace):
    """pk.w: BASE'in katı (çoğu kumarbaz için 1.0; Altılı'nın değişken kupon maliyeti için cost/BASE)."""
    verb = "INSERT OR REPLACE" if replace else "INSERT OR IGNORE"
    n = 0
    for pk in picks:
        cur = conn.execute(
            f"""
            {verb} INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, p_model, p_agf, placed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (track, pk.persona, pk.race_id, pk.bet_type, json.dumps(pk.combo),
             BASE * pk.w, pk.p, pk.agfp, now_iso),
        )
        n += cur.rowcount
    conn.commit()
    return n


def _track_has_bets(conn, track, date_str):
    """Bu izde, bu güne ait (race_id tarihle başlar; çifte 'a|b' da öyle) herhangi bir bahis var mı?"""
    return conn.execute(
        "SELECT 1 FROM vb_bets WHERE track = ? AND race_id LIKE ? LIMIT 1", (track, f"{date_str}%")
    ).fetchone() is not None


def _altili_groups(main_conn, date_str):
    """Program kazısından önceden bilinen altılı grupları (sonuç gelmiş olsa da olmasa da)."""
    rows = main_conn.execute(
        "SELECT city, which, start_race, end_race FROM altili WHERE date = ?", (date_str,)
    ).fetchall()
    out = []
    for city, which, start, end in rows:
        if end is None or start is None or end - start != 5:
            continue
        out.append(AltiliGroup(city, which, tuple(f"{date_str}_{city}_{n}" for n in range(start, end + 1))))
    return out


def _altili_cutoff(main_conn, date_str, groups):
    """Günün en erken altılısının ilk ayak saati (ISO, +03:00), yoksa None.

    Tek sınır: p_altili günün gruplarından birini seçtiği için seçim anında hepsi aynı bilgiyle görülmeli.
    """
    posts = [
        row[0]
        for g in groups
        for row in main_conn.execute("SELECT post_time FROM races WHERE race_id = ?", (g.race_ids[0],))
        if row[0]
    ]
    return f"{date_str}T{min(posts)}:00+03:00" if posts else None


def cmd_place_b(args):
    """Sabah erken fund_06 tahminini (ayrı --out db'ye) üretip Track B'nin bahislerini kaydet.

    Günde yalnız bir kez: o güne ait Track B bahsi varsa hiçbir şey yapmaz (ikinci çalışma tahmini kaydırıp
    "sabah erken tek tahmin" varsayımını bozuyordu).
    """
    guard_conn = _open(args.state_db)
    ensure_schema(guard_conn)
    try:
        if _track_has_bets(guard_conn, "B_sabah_fund06", args.date):
            print(f"[virtual_bayi] place-b: {args.date} için Track B bahisleri zaten yerleştirilmiş, atlandı")
            return
    finally:
        guard_conn.close()
    morning_db = args.morning_db
    cmd = [
        sys.executable, str(REPO / "scripts" / "forward_v5.py"),
        "--date", args.date, "--db", args.main_db, "--out", morning_db,
        "--models", ",".join(t[1] for t in MORNING_TRACKS), "--model-cache-dir", args.model_cache_dir,
        "--due-max-min", "100000000", "--once",
    ]
    print(f"[virtual_bayi] sabah tahmini çalıştırılıyor: {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, check=False, cwd=str(REPO))

    main_conn = _open(args.main_db)
    pred_conn = _open(morning_db)
    state_conn = _open(args.state_db)
    ensure_schema(state_conn)
    try:
        groups = _altili_groups(main_conn, args.date)
        evening = evening_cities(main_conn, args.date)
        now_iso = datetime.datetime.now().isoformat(timespec="seconds")
        for track, model_version, _label, _short in MORNING_TRACKS:
            day = build_day(main_conn, pred_conn, args.date, model_version, snap_which="min")
            day_by_rid = {r.rid: r for r in day}
            total = 0
            for _name, _kind, fn, _bet_type in PERSONAS:
                total += _insert_picks(state_conn, track, fn(day), now_iso, replace=False)
            late = evening if track == TRACK_B_V10[0] else {}       # bu şehirlerin kuponu place-late'te
            for _name, _kind, fn, _bet_type in ALTILI_PERSONAS:
                total += _insert_picks(state_conn, track, fn([g for g in groups if g.city not in late], day_by_rid),
                                       now_iso, replace=False)
            print(f"[virtual_bayi] place-b ({track}): {len(day)} koşu, {total} yeni bahis")
            if track == TRACK_B_V10[0]:
                try:        # diğer bahis türlerindeki bir hata asıl kuponları durdurmasın
                    extra = [pk for pk in extra_picks(args.prog_dir, args.date, day_by_rid)
                             if pk.bet_type not in COUPON_TYPES or city_of(pk.race_id) not in late]
                    n = _insert_picks(state_conn, track, extra, now_iso, replace=False)
                    print(f"[virtual_bayi] place-b ({track}): {n} diğer tür bahsi")
                except Exception as exc:
                    print(f"[virtual_bayi] UYARI: diğer bahis türleri yerleştirilemedi: {exc!r}")
    finally:
        main_conn.close()
        pred_conn.close()
        state_conn.close()


def cmd_place_late(args, now=None):
    """Akşam hipodromunun altılı ve çoklu kuponlarını ilk koşusuna LATE_MIN dk kala, taze AGF + v10 ile kaydet.

    Şehir başına bir kez yazılır. Dönüş 0: yeni kupon yazıldı (sayfa tazelenmeli), 3: yapılacak bir şey yok.
    """
    now = now or datetime.datetime.now(ZoneInfo("Europe/Istanbul"))
    track, model_version = TRACK_B_V10[:2]

    def left(post):
        return (datetime.datetime.fromisoformat(f"{args.date}T{post}:00+03:00") - now).total_seconds() / 60

    main_conn = _open(args.main_db)
    state_conn = _open(args.state_db)
    ensure_schema(state_conn)
    try:
        done = {city_of(rid) for (rid,) in state_conn.execute(
            f"SELECT race_id FROM vb_bets WHERE track = ? AND race_id LIKE ? AND bet_type IN ({','.join('?' * len(COUPON_TYPES))})",
            (track, f"{args.date}%", *COUPON_TYPES))}
        cities = [city for city, first in evening_cities(main_conn, args.date).items()
                  if LATE_GUARD_MIN < left(first) <= LATE_MIN and city not in done]
        if not cities:
            return 3
        predicted = {rid for (rid,) in state_conn.execute(
            "SELECT DISTINCT race_id FROM predictions_v5 WHERE model_version = ? AND race_id LIKE ?",
            (model_version, f"{args.date}%"))}
        if any(0 < left(post) <= LATE_GUARD_MIN and rid not in predicted for rid, post in main_conn.execute(
                "SELECT race_id, post_time FROM races WHERE date = ? AND post_time IS NOT NULL "
                "AND COALESCE(status, '') != 'cancelled'", (args.date,))):
            return 3                                      # önce yaklaşan koşunun canlı tahmini
        subprocess.run([
            sys.executable, str(REPO / "scripts" / "forward_v5.py"),
            "--date", args.date, "--db", args.main_db, "--out", args.late_db,
            "--models", model_version, "--model-cache-dir", args.model_cache_dir,
            "--due-max-min", "100000000", "--once",
        ], check=False, cwd=str(REPO))
        pred_conn = _open(args.late_db)
        try:
            day_by_rid = {r.rid: r for r in build_day(main_conn, pred_conn, args.date, model_version, snap_which="max")}
        finally:
            pred_conn.close()
        groups = _altili_groups(main_conn, args.date)
        picks = [pk for city in cities for _name, _kind, fn, _bet_type in ALTILI_PERSONAS
                 for pk in fn([g for g in groups if g.city == city], day_by_rid)]
        try:        # diğer bahis türlerindeki bir hata altılı kuponunu durdurmasın
            picks += [pk for pk in extra_picks(args.prog_dir, args.date, day_by_rid)
                      if pk.bet_type in COUPON_TYPES and city_of(pk.race_id) in cities]
        except Exception as exc:
            print(f"[virtual_bayi] UYARI: akşam çoklu kuponları yerleştirilemedi: {exc!r}")
        n = _insert_picks(state_conn, track, picks, now.isoformat(timespec="seconds"), replace=False)
        print(f"[virtual_bayi] place-late ({', '.join(cities)}): {n} yeni kupon")
        return 0 if n else 3
    finally:
        main_conn.close()
        state_conn.close()


def cmd_place_a(args):
    """Günün (zaten üretilmiş) v7/v8/v9/v10 kapanış tahminlerinden tüm Track A izlerinin bahislerini kaydet."""
    main_conn = _open(args.main_db)
    state_conn = _open(args.state_db)
    ensure_schema(state_conn)
    try:
        groups = _altili_groups(main_conn, args.date)
        cutoff = _altili_cutoff(main_conn, args.date, groups)
        now_iso = datetime.datetime.now().isoformat(timespec="seconds")
        total = 0
        for track, model_version, _label, _short in TRACK_A_MODELS:
            if not _has_predictions(state_conn, args.date, model_version):
                print(
                    f"[virtual_bayi] place-a ({track}): {args.date} için {model_version} tahmini yok, atlandı"
                )
                continue
            day = build_day(main_conn, state_conn, args.date, model_version, snap_which="max")
            n_track = 0
            for _name, _kind, fn, _bet_type in PERSONAS:
                n_track += _insert_picks(state_conn, track, fn(day), now_iso, replace=False)
            if cutoff:
                early = build_day(main_conn, state_conn, args.date, model_version, snap_which="max", cutoff=cutoff)
                early_by_rid = {r.rid: r for r in early}
                for _name, _kind, fn, _bet_type in ALTILI_PERSONAS:
                    picks = [
                        pk._replace(combo={**pk.combo, "cutoff": cutoff}) for pk in fn(groups, early_by_rid)
                    ]
                    n_track += _insert_picks(state_conn, track, picks, now_iso, replace=False)
            total += n_track
            print(f"[virtual_bayi] place-a ({track}): {len(day)} koşu, {n_track} yeni bahis")
        print(f"[virtual_bayi] place-a toplam: {total} yeni bahis")
    finally:
        main_conn.close()
        state_conn.close()


def cmd_place_live(args, now=None):
    """Tahmini yazılmış ve henüz başlamamış her koşu için kumarbazların o koşudaki seçimini kaydet.

    Her kumarbaza yalnız o koşu verilir: tüm gün verilseydi "günün en iyi K koşusu" seçimi sonraki
    koşuların verisini görürdü. INSERT OR IGNORE: aynı koşu için ikinci çağrı bir şey eklemez.
    """
    now = now or datetime.datetime.now(ZoneInfo("Europe/Istanbul"))
    now_iso = now.isoformat(timespec="seconds")
    track, model_version = TRACK_LIVE[:2]
    main_conn = _open(args.main_db)
    state_conn = _open(args.state_db)
    ensure_schema(state_conn)
    try:
        post = dict(main_conn.execute("SELECT race_id, post_time FROM races WHERE date = ?", (args.date,)))
        total = 0
        for race in build_day(main_conn, state_conn, args.date, model_version, snap_which="max"):
            if not any(x == x for x in race.p):          # bu koşunun tahmini henüz yok
                continue
            if not post.get(race.rid) or f"{args.date}T{post[race.rid]}:00+03:00" <= now_iso:
                continue                                  # başlamış koşuya sonradan tavsiye yazılmaz
            # Canlı ganyan havuzu koşuya ~7 dk kala sığ olabildiğinden, piyasa favorisi
            # kıyasları (Temkinli Tarık, Bitik Bilal) sığ oran gürültüsü yerine AGF 1. favorisini alır.
            agf_race = DayRace(
                race.rid, race.prog, race.p, race.agfp,
                [0.70 / max(float(x), 0.003) if x == x else float("nan") for x in race.agfp],
            )
            picks = []
            for name, _kind, fn, bet_type in PERSONAS:
                if bet_type not in LIVE_BET_TYPES:
                    continue
                if name == "Bitik Bilal" and state_conn.execute(
                    "SELECT COUNT(*) FROM vb_bets WHERE track = ? AND persona = ? AND race_id LIKE ?",
                    (track, name, f"{args.date}%"),
                ).fetchone()[0] >= LIVE_BITIK_RACES:
                    continue
                extra = {"seed": zlib.crc32(race.rid.encode())} if name == "Rastgele Remzi" else {}
                r_use = agf_race if name in ("Temkinli Tarık", "Bitik Bilal") else race
                picks += fn([r_use], **extra)
            total += _insert_picks(state_conn, track, picks, now_iso, replace=False)
        print(f"[virtual_bayi] place-live: {total} yeni bahis ({track})")
    finally:
        main_conn.close()
        state_conn.close()


# ----------------------------------------------------------------------------- settle
def _race_result(conn, race_id):
    row = conn.execute("SELECT status FROM races WHERE race_id = ?", (race_id,)).fetchone()
    return row[0] if row else None


def _ganyan_outcome(conn, race_id, prog_no):
    row = conn.execute(
        "SELECT finish, ganyan, COALESCE(scratched, 0) FROM runners WHERE race_id = ? AND prog_no = ?",
        (race_id, prog_no),
    ).fetchone()
    if row is None:
        return None
    finish, ganyan, scratched = row
    if scratched:
        return "void"
    if finish is None:
        return None
    return (int(finish) == 1, float(ganyan) if ganyan else 0.0)


def _bet_rows(conn, race_id, bet_name):
    rows = conn.execute("SELECT combo, payout FROM bets WHERE race_id = ? AND bet = ?", (race_id, bet_name)).fetchall()
    out = []
    for combo, payout in rows:
        pos = parse_combo(combo)
        if pos is None or not payout or payout <= 0:
            continue
        if bet_name == "PLASE" and len(pos) != 1:
            continue
        out.append((pos, float(payout)))
    return out


def _cifte_rows(conn, race_id_b):
    """race_id_b'nin ÇİFTE ödeme satırları (ilk ayak numarası doğrulanarak)."""
    _date, city, no_s = race_id_b.rsplit("_", 2)
    no = int(no_s)
    rows = conn.execute("SELECT combo, payout FROM bets WHERE race_id = ? AND bet LIKE '%. ÇİFTE'", (race_id_b,)).fetchall()
    out = []
    for combo, payout in rows:
        bet_label = conn.execute(
            "SELECT bet FROM bets WHERE race_id = ? AND combo = ? AND bet LIKE '%. ÇİFTE' LIMIT 1", (race_id_b, combo)
        ).fetchone()
        if not bet_label:
            continue
        try:
            leg_no = int(bet_label[0].split(".")[0])
        except ValueError:
            continue
        if leg_no + 1 != no:
            continue
        pos = parse_combo(combo)
        if pos is None or not payout or payout <= 0:
            continue
        out.append((pos, float(payout)))
    return out


def _settle_altili(main_conn, combo, stake):
    """Altılı Ayşe/Kemal: combo = {'race_ids': [...6...], 'selected': [[...],...]}; getiri oranı = ikramiye / maliyet."""
    race_ids = combo["race_ids"]
    date, city, start_s = race_ids[0].rsplit("_", 2)
    row = main_conn.execute(
        "SELECT legs, payout FROM altili WHERE date = ? AND city = ? AND start_race = ?",
        (date, city, int(start_s)),
    ).fetchone()
    if row is None or row[0] is None:
        return None   # henüz sonuçlanmadı (legs bilinmiyor)
    legs = json.loads(row[0])
    payout = float(row[1] or 0.0)
    selected = combo["selected"]
    win = len(legs) == 6 and all(set(selected[i]) & set(legs[i]) for i in range(6))
    return (win, (payout / stake) if (win and stake > 0) else 0.0)


def _settle_one(main_conn, bet_type, race_id, combo, stake=None):
    """Tek bir bekleyen bahsi çöz: (win, payout_oran) ya da None (henüz sonuçlanmadı) ya da 'void'."""
    if bet_type in EXTRA_TYPES:
        return settle_extra(main_conn, bet_type, race_id, combo)

    if bet_type == "altili":
        return _settle_altili(main_conn, combo, stake)

    if bet_type == "cifte":
        rid_a, rid_b = race_id.split("|")
        if _race_result(main_conn, rid_a) != "result" or _race_result(main_conn, rid_b) != "result":
            return None
        rows = _cifte_rows(main_conn, rid_b)
        got = paid(rows, tuple(combo))
        return (got > 0, got)

    if _race_result(main_conn, race_id) != "result":
        return None

    if bet_type == "ganyan":
        outcome = _ganyan_outcome(main_conn, race_id, combo[0])
        if outcome is None:
            return None
        if outcome == "void":
            return "void"
        win, odds = outcome
        return (win, odds if win else 0.0)

    bet_name = BET[bet_type]
    rows = _bet_rows(main_conn, race_id, bet_name)
    if not rows:
        return "void"   # bu bahis türü bu koşuda hiç oynatılmamış
    cs = combos_of(bet_type, combo)
    got = sum(paid(rows, c) for c in cs) / UNIT.get(bet_name, 1.0)
    return (got > 0, got / len(cs))


SEQUENTIAL = {name: kind for name, kind, *_ in PERSONAS if kind != "flat"}   # Bitik (bitik), Selin (kelly)


def _replay_sequential(main_conn, state_conn):
    """Bitik (kaybedince katla) ve Selin (çeyrek Kelly): bahis tutarı kasa/seriye bağlı, yani sırayla belli olur.

    Bahisler koşu saatine göre dizilip her çağrıda baştan oynatılır (sim ile aynı kural); ilk sonuçlanmamış
    bahiste durur, böylece tutar hiçbir zaman henüz bilinmeyen bir sonuca dayanmaz.
    """
    n_settled = n_void = 0
    for track, persona in state_conn.execute("SELECT DISTINCT track, persona FROM vb_bets").fetchall():
        kind = SEQUENTIAL.get(persona)
        if kind is None:
            continue
        rows = state_conn.execute(
            "SELECT id, bet_type, race_id, combo, p_model, p_agf, settled FROM vb_bets WHERE track = ? AND persona = ?",
            (track, persona),
        ).fetchall()
        post = {rid: (main_conn.execute("SELECT post_time FROM races WHERE race_id = ?", (rid,)).fetchone() or ("",))[0] or ""
                for rid in {r[2] for r in rows}}
        rows.sort(key=lambda r: (r[2][:10], post[r[2]], r[0]))
        bank, streak, day, open_, spent = BANK0, 0, None, BANK0, 0.0
        for bet_id, bet_type, race_id, combo_json, p, agf, was_settled in rows:
            if _race_result(main_conn, race_id) == "cancelled":
                res = "void"
            else:
                res = _settle_one(main_conn, bet_type, race_id, json.loads(combo_json))
            if res is None:
                break
            if race_id[:10] != day:
                day, open_, spent = race_id[:10], bank, 0.0
            stake = 0.0
            if res != "void":
                stake = min(stake_tl(kind, bank, float(p or 0.0), float(agf or 0.0), streak, open_, spent), bank)
            if res == "void" or stake < MIN_BET:
                state_conn.execute(
                    "UPDATE vb_bets SET settled = 1, win = NULL, payout_tl = NULL, stake_tl = ? WHERE id = ?",
                    (BASE if res == "void" else 0.0, bet_id),
                )
                n_void += 0 if was_settled else 1
                continue
            win, odds_ret = res
            payout = stake * odds_ret if win else 0.0
            state_conn.execute(
                "UPDATE vb_bets SET settled = 1, win = ?, payout_tl = ?, stake_tl = ? WHERE id = ?",
                (int(win), payout, stake, bet_id),
            )
            bank += payout - stake
            spent += stake
            streak = 0 if win else streak + 1
            n_settled += 0 if was_settled else 1
    state_conn.commit()
    return n_settled, n_void


def cmd_settle(args):
    main_conn = _open(args.main_db)
    state_conn = _open(args.state_db)
    ensure_schema(state_conn)
    try:
        pending = [
            r for r in state_conn.execute(
                "SELECT id, bet_type, race_id, combo, stake_tl, persona FROM vb_bets WHERE settled = 0"
            ).fetchall()
            if r[5] not in SEQUENTIAL
        ]
        n_settled = n_void = 0
        for bet_id, bet_type, race_id, combo_json, stake, _persona in pending:
            combo = json.loads(combo_json)
            res = _settle_one(main_conn, bet_type, race_id, combo, stake=stake)
            if res is None:
                continue
            if res == "void":
                state_conn.execute("UPDATE vb_bets SET settled = 1, win = NULL, payout_tl = NULL WHERE id = ?", (bet_id,))
                n_void += 1
                continue
            win, odds_ret = res
            # diğer türlerde stake 0: payout_tl resmî ikramiyeyi tutar, kasaya girmez (_ledger saymaz)
            payout = (odds_ret if bet_type in EXTRA_TYPES else stake * odds_ret) if win else 0.0
            state_conn.execute(
                "UPDATE vb_bets SET settled = 1, win = ?, payout_tl = ? WHERE id = ?",
                (int(win), payout, bet_id),
            )
            n_settled += 1
        state_conn.commit()
        s2, v2 = _replay_sequential(main_conn, state_conn)
        n_settled += s2
        n_void += v2
        print(f"[virtual_bayi] settle: {n_settled} bahis sonuçlandı, {n_void} boş (oynanmamış) sayıldı")
    finally:
        main_conn.close()
        state_conn.close()


LIVE_RESULT_AFTER_MIN, LIVE_RESULT_GIVE_UP_MIN, LIVE_RESULT_GAP_S = 4, 180, 60


def cmd_live_results(args, now=None):
    """Gün içi sonuç: başlama saatinden 4-180 dk geçmiş, sonucu yazılmamış koşusu ya da ikramiyesi henüz
    düşmemiş altılısı olan şehrin TJK sonuç CSV'sini (şehir başına en sık 60 sn'de bir) çeker, yalnız kazananı ve
    ikramiye satırı (GANYAN dahil) yazılmış koşuları yazar ve bekleyen bahisleri kapatır. İkramiyesi henüz
    yazılmamış koşu settle edilseydi ganyan 0 TL'lik "tuttu", diğer türler "oynanmadı" diye kalıcı kapanırdı.

    Kısmi dosyada kazananı olmayan koşu iptal sayılmaz (henüz koşulmamış olabilir); gerçek iptali akşamki tam
    güncelleme yazar. Tahminler etkilenmez: forward_v5 günün sonuç sütunlarını zaten maskeler.
    Dönüş 0: yeni sonuç veya altılı ikramiyesi yazıldı (sayfa tazelenmeli), 3: yeni bir şey yok.
    """
    now = now or datetime.datetime.now(ZoneInfo("Europe/Istanbul"))
    lo, hi = datetime.timedelta(minutes=LIVE_RESULT_AFTER_MIN), datetime.timedelta(minutes=LIVE_RESULT_GIVE_UP_MIN)
    main_conn = _open(args.main_db)
    fresh = 0
    try:
        open_races = list(main_conn.execute(
            "SELECT city, post_time FROM races WHERE date = ? AND post_time IS NOT NULL "
            "AND COALESCE(status, '') NOT IN ('result', 'cancelled')",
            (args.date,),
        ))
        open_altili = list(main_conn.execute(
            "SELECT a.city, r.post_time FROM altili a "
            "JOIN races r ON r.race_id = a.date || '_' || a.city || '_' || a.end_race "
            "WHERE a.date = ? AND a.legs IS NULL AND r.post_time IS NOT NULL "
            "AND COALESCE(r.status, '') != 'cancelled'",
            (args.date,),
        ))
        due = sorted({
            city
            for city, post in open_races + open_altili
            if lo <= now - datetime.datetime.fromisoformat(f"{args.date}T{post}:00+03:00") <= hi
        })
        for city in due:
            fn = Path(args.res_dir) / f"{args.date}_{city}.csv"
            if fn.exists() and time.time() - fn.stat().st_mtime < LIVE_RESULT_GAP_S:
                continue
            fn.parent.mkdir(parents=True, exist_ok=True)
            st, data = tjk_get(results_csv_url(args.date, city, cache_bust=int(time.time())), tries=1)
            fn.write_bytes(data if st == 200 and data else b"")      # başarısız denemede de bekleme süresi işler
            if st != 200 or not data:
                continue
            parsed = parse_results_file(str(fn), date=args.date, city=city)
            paid_ids = {b["race_id"] for b in parsed["bets"] if b["bet"] == "GANYAN"}
            done = {r["race_id"] for r in parsed["races"] if r["status"] == "result" and r["race_id"] in paid_ids}
            known = {rid for (rid,) in main_conn.execute(
                "SELECT race_id FROM races WHERE date = ? AND city = ? AND status = 'result'", (args.date, city))}
            done_altili = [a for a in parsed["altili"] if f"{args.date}_{city}_{a['end_race']}" in done]
            known_altili = {int(w) for (w,) in main_conn.execute(
                "SELECT which FROM altili WHERE date = ? AND city = ? AND legs IS NOT NULL", (args.date, city))}
            new_races = done - known
            new_altili = [a for a in done_altili if int(a["which"]) not in known_altili]
            if not new_races and not new_altili:
                continue
            upsert_results(main_conn, {
                "races": [r for r in parsed["races"] if r["race_id"] in done],
                "runners": [x for x in parsed["runners"] if x["race_id"] in done],
                "bets": [b for b in parsed["bets"] if b["race_id"] in done],
                "altili": done_altili,
            })
            fresh += len(new_races) + len(new_altili)
    finally:
        main_conn.close()
    if not fresh:
        return 3
    print(f"[virtual_bayi] live-results: {fresh} yeni sonuç/altılı yazıldı")
    cmd_settle(args)
    return 0


def cmd_day_done(args):
    """Günün tüm koşuları ve altılı ikramiyeleri sonuçlandıysa 0, hâlâ bekleyen varsa 3 döner."""
    main_conn = _open(args.main_db)
    try:
        total = main_conn.execute("SELECT COUNT(*) FROM races WHERE date = ?", (args.date,)).fetchone()[0]
        if total == 0:
            return 3
        open_races = main_conn.execute(
            "SELECT COUNT(*) FROM races WHERE date = ? AND COALESCE(status, '') NOT IN ('result', 'cancelled')",
            (args.date,),
        ).fetchone()[0]
        if open_races > 0:
            return 3
        open_altili = main_conn.execute(
            "SELECT COUNT(*) FROM altili a "
            "LEFT JOIN races r ON r.race_id = a.date || '_' || a.city || '_' || a.end_race "
            "WHERE a.date = ? AND a.legs IS NULL AND COALESCE(r.status, '') != 'cancelled'",
            (args.date,),
        ).fetchone()[0]
        return 0 if open_altili == 0 else 3
    finally:
        main_conn.close()


# ----------------------------------------------------------------------------- report
def _ledger(conn, track, persona):
    rows = conn.execute(
        f"""
        SELECT settled, win, stake_tl, payout_tl FROM vb_bets
        WHERE track = ? AND persona = ? AND bet_type NOT IN ({",".join("?" * len(EXTRA_TYPES))})
          AND NOT (track LIKE 'A%' AND bet_type = 'altili' AND combo NOT LIKE '%"cutoff"%')
        ORDER BY placed_at, id
        """,
        (track, persona, *EXTRA_TYPES),
    ).fetchall()
    bank = BANK0
    n_settled = n_pending = n_void = n_hit = 0
    for settled, win, stake, payout in rows:
        if not settled:
            n_pending += 1
            continue
        if win is None:
            n_void += 1
            continue
        n_settled += 1
        if win:
            n_hit += 1
        bank += (payout or 0.0) - stake
    return dict(bank=bank, n_settled=n_settled, n_pending=n_pending, n_void=n_void, n_hit=n_hit)


def cmd_report(args):
    state_conn = _open(args.state_db)
    ensure_schema(state_conn)
    try:
        lines = ["# Sanal Bayi — Canlı Kumarbaz Defteri\n"]
        lines.append(
            "> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: "
            "**Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), "
            "**Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), "
            "**C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; "
            "3 Aralık 2026'da eklendi). "
            "Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu "
            "Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, "
            "geriye dönük simülasyonla birebir aynı. "
            "A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); "
            "sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. "
            "**Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan "
            "bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin "
            "(çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli "
            "değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri \"Boş\" sütununa düşer.\n"
        )
        all_personas = list(PERSONAS) + list(ALTILI_PERSONAS)
        ledgers = {
            (track, name): _ledger(state_conn, track, name)
            for track, _mv, _label, _short in ALL_TRACKS
            for name, *_ in all_personas
        }

        short_headers = " | ".join(short for _t, _mv, _l, short in ALL_TRACKS)
        short_align = "|".join("---:" for _ in ALL_TRACKS)
        lines.append("\n## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)\n")
        lines.append(f"| Kumarbaz | {short_headers} |")
        lines.append(f"|---|{short_align}|")
        for name, *_ in all_personas:
            cells = " | ".join(
                f"{ledgers[(track, name)]['bank']:,.0f} ({ledgers[(track, name)]['n_settled']})"
                for track, _mv, _l, _short in ALL_TRACKS
            )
            lines.append(f"| {name} | {cells} |")

        for track, _mv, label, _short in ALL_TRACKS:
            lines.append(f"\n## {label}\n")
            lines.append("| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |")
            lines.append("|---|---:|---:|---:|---:|---:|")
            for name, *_ in all_personas:
                led = ledgers[(track, name)]
                hit = f"{led['n_hit'] / led['n_settled']:.1%}" if led["n_settled"] else "—"
                lines.append(
                    f"| {name} | {led['bank']:,.0f} | {led['n_settled']} | {hit} | "
                    f"{led['n_pending']} | {led['n_void']} |"
                )
        extra = state_conn.execute(
            f"""
            SELECT bet_type, persona, SUM(settled AND win IS NOT NULL), SUM(COALESCE(win, 0)), SUM(NOT settled),
                   SUM(COALESCE(payout_tl, 0))
            FROM vb_bets WHERE bet_type IN ({",".join("?" * len(EXTRA_TYPES))})
            GROUP BY bet_type, persona ORDER BY bet_type, persona
            """,
            EXTRA_TYPES,
        ).fetchall()
        if extra:
            lines.append("\n## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)\n")
            lines.append("| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |")
            lines.append("|---|---|---:|---:|---:|---:|")
            for bet_type, persona, done, hit, pending, dividend in extra:
                lines.append(f"| {LABELS[bet_type]} | {persona} | {done} | {hit} | {pending} | {dividend:,.2f} |")
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"[virtual_bayi] yazıldı: {out_path}")
    finally:
        state_conn.close()


def build_arg_parser():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--main-db", default="data/ganyan.db")
    ap.add_argument("--state-db", default="state/forward_v5.db")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("place-b", help="Sabah erken fund_06 + Track B bahislerini yerleştir")
    p.add_argument("--date", required=True)
    p.add_argument("--morning-db", default="state/vb_morning.db")
    p.add_argument("--model-cache-dir", default="data/forward_models")
    p.add_argument("--prog-dir", default="data/raw/program", help="Günün program CSV'leri (diğer bahis türleri)")
    p.set_defaults(func=cmd_place_b)

    p = sub.add_parser("place-late", help="Akşam hipodromunun altılı/çoklu kuponlarını ilk koşuya 60 dk kala kaydet")
    p.add_argument("--date", required=True)
    p.add_argument("--late-db", default="state/vb_late.db")
    p.add_argument("--model-cache-dir", default="data/forward_models")
    p.add_argument("--prog-dir", default="data/raw/program", help="Günün program CSV'leri (diğer bahis türleri)")
    p.set_defaults(func=cmd_place_late)

    p = sub.add_parser("place-live", help="Yeni tahmin yazılan koşuların canlı tavsiyelerini kaydet")
    p.add_argument("--date", required=True)
    p.set_defaults(func=cmd_place_live)

    p = sub.add_parser("place-a", help="Kapanış v7/v8/v9/v10 + Track A bahislerini yerleştir")
    p.add_argument("--date", required=True)
    p.set_defaults(func=cmd_place_a)

    p = sub.add_parser("live-results", help="Gün içinde biten koşuların sonucunu çek ve settle et")
    p.add_argument("--date", required=True)
    p.add_argument("--res-dir", default="data/raw/results_live")
    p.set_defaults(func=cmd_live_results)

    p = sub.add_parser("day-done", help="Günün tüm koşuları ve altılı ikramiyeleri sonuçlandıysa 0 döner")
    p.add_argument("--date", required=True)
    p.set_defaults(func=cmd_day_done)

    p = sub.add_parser("settle", help="Bekleyen bahisleri sonuçlanmış koşularla kapat")
    p.set_defaults(func=cmd_settle)

    p = sub.add_parser("report", help="state/VIRTUAL_BAYI.md yaz")
    p.add_argument("--out", default="state/VIRTUAL_BAYI.md")
    p.set_defaults(func=cmd_report)
    return ap


def main(argv=None):
    ap = build_arg_parser()
    args = ap.parse_args(argv)
    return args.func(args) or 0


if __name__ == "__main__":
    raise SystemExit(main())
