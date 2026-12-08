#!/usr/bin/env python3
"""Sanal bayinin (run_virtual_bayi.py) gerçek günlük kupon önerilerinden tıklanabilir wa.me
linki üretir. API anahtarı/hesap gerekmez — link açıldığında WhatsApp'ta mesaj kutusu hazır
gelir, göndermeyi kullanıcı kendisi yapar.

Kullanım:
    python scripts/send_whatsapp_links.py --date 2026-12-02 [905XXXXXXXXX ...]
    (numara verilmezse link açılınca kişi/grup WhatsApp'ta seçilir; --out ile linkler dosyaya yazılır)
"""
import argparse
import datetime
import json
import sqlite3
import sys
import time
import urllib.parse
from pathlib import Path
from zoneinfo import ZoneInfo

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))

from ganyan.kumarbaz_extra import (  # noqa: E402
    EXTRA_TYPES, LABELS, LATE_MIN, MULTI, MULTI_TYPES, _MULTI_RE, evening_cities, offered, program_offers,
)
from ganyan.kumarbaz_personas import ALT_UNIT_TL, BET, UNIT, combos_of  # noqa: E402
from ganyan.parse_program import RACE_RE  # noqa: E402
from ganyan.tjk import DELAY, get as tjk_get, program_csv_url  # noqa: E402

TRACK_SOURCE = {"B_sabah_v10": "sabah AGF + v10_hlb", "B_sabah_fund06": "sabah AGF + fund_06"}
# programın koşu altı satırında bu ad yoksa o koşuda bu bahis oynanamaz (çifte: "N. ÇİFTE Bu koşudan başlar")
OFFER_TOKEN = {"ganyan": "GANYAN", "plase": "PLASE", "ikili": "İKİLİ", "sirali": "SIRALI İKİLİ", "uclu": "ÜÇLÜ BAHİS"}


def _offers(prog_dir, date_str):
    """{(şehir, koşu no): [bahis adı]} — günün program CSV'lerinden; dosya yoksa boş, yani hiçbir şey gizlenmez."""
    out = {}
    for path in Path(prog_dir).glob(f"{date_str}_*.csv") if prog_dir else ():
        city = path.stem[len(date_str) + 1:]
        for no, tokens in program_offers(path).items():
            out[(city, no)] = tokens
    return out


def _scratched(prog_dir, date_str):
    """{(şehir, koşu no, at no)}: program CSV'sinde "(Koşmaz)" yazan atlar. DB koşu öncesinde bunu tutmaz."""
    out = set()
    for path in Path(prog_dir).glob(f"{date_str}_*.csv") if prog_dir else ():
        city, race_no = path.stem[len(date_str) + 1:], None
        for line in path.read_text(encoding="utf-8-sig", errors="replace").splitlines():
            line = line.strip()
            m = RACE_RE.match(line)
            if m:
                race_no = int(m.group(1))
                continue
            f = line.split(";")
            if race_no is not None and len(f) > 2 and f[0].isdigit() and "(Koşmaz)" in f[1]:
                out.add((city, race_no, int(f[0])))
    return out


def _fetch_programs(prog_dir, date_str, cities):
    """Eksik şehirlerin program CSV'sini indirir: canlı döngü yalnız koşusu yaklaşan şehri tazelediği için sonraki
    oturumlarda biten şehrin dosyası bulunmaz, gizleme ve koşmaz bilgisi kaybolurdu."""
    Path(prog_dir).mkdir(parents=True, exist_ok=True)
    for city in cities:
        fn = Path(prog_dir) / f"{date_str}_{city}.csv"
        if fn.exists():
            continue
        st, data = tjk_get(program_csv_url(date_str, city), tries=1)
        time.sleep(DELAY)
        if st == 200 and data:
            fn.write_bytes(data)


def _playable(offers, races, race_id, bet_type):
    """Bahis türü o koşuda açık mı. Kumarbaz kuralları geçmiş testlerle aynı kalsın diye seçim değişmez; açılmamış
    türdeki tavsiye (sonucu "sayılmadı" olur) yalnız sayfada ve WhatsApp metninde gösterilmez. Bilinmiyorsa açık say."""
    city, no, _post = races.get(race_id.split("|")[0], (None, None, None))
    tokens = offers.get((city, no))
    if tokens is None:
        return True
    if bet_type == "cifte":
        return any(t.endswith("ÇİFTE Bu koşudan başlar") for t in tokens)
    return OFFER_TOKEN.get(bet_type) in (None, *tokens)


def _races(main_conn, date_str):
    rows = main_conn.execute(
        "SELECT race_id, city, race_no, post_time FROM races WHERE date = ?", (date_str,)
    ).fetchall()
    return {rid: (city, race_no, post_time) for rid, city, race_no, post_time in rows}


def _format_combo(bet_type, combo_raw):
    combo = json.loads(combo_raw)
    if bet_type == "altili":
        legs = "\n".join(
            f"    {i + 1}. ayak: {'-'.join(str(n) for n in sel)}"
            for i, sel in enumerate(combo["selected"])
        )
        return legs
    label = BET.get(bet_type) or LABELS.get(bet_type, bet_type.upper())
    nums = "-".join(str(n) for n in (combo["selected"] if bet_type in EXTRA_TYPES else combo))
    return f"{label}: {nums}"


def _desc(races, race_id, bet_type, combo_raw):
    """Tek koşuya yazılan bahsin metni (çifte ilk ayağın altında, iki koşu numarasıyla)."""
    if bet_type != "cifte" or "|" not in race_id:
        return _format_combo(bet_type, combo_raw)
    nos = [races.get(r, ("?", "?", "?"))[1] for r in race_id.split("|")]
    combo = json.loads(combo_raw)
    return f"ÇİFTE ({nos[0]}-{nos[1]}. koşu): {combo[0]}-{combo[1]}"


def _shown_payout(bet_type, combo, stake, payout):
    """Tutan bahiste TJK'nın ilan ettiği ikramiye (TL). Tek koşuluklarda payout_tl 50 TL'lik bahsin getirisidir
    (üçlüde 6 sıraya bölünmüş), ilan edilen tutara geri çevrilir; altılı ve diğer türlerde zaten ilan edilen tutardır."""
    if bet_type == "altili" or bet_type in EXTRA_TYPES:
        return payout
    if not stake:
        return None
    n = 1 if bet_type in ("ganyan", "cifte") else len(combos_of(bet_type, combo))
    return payout / stake * UNIT.get(BET.get(bet_type), 1.0) * n


PERSONA_META = {
    "Değerci Deniz": ("Ganyan", "Model ihtimali AGF'den belirgin yüksek değer atları", False),
    "Stratejik Selin": ("Ganyan", "Değerci'nin atlarına çeyrek Kelly oranıyla bahis", False),
    "Dengeli Derya": ("Plase", "Değerci'nin değer atlarına ilk 2 (plase)", False),
    "Plase Pınar": ("Plase", "Modelin en emin olduğu koşularda 1. tercih plase", False),
    "Mantıklı Mehmet": ("Ganyan", "Modelin en emin olduğu koşularda 1. tercih ganyan", False),
    "Temkinli Tarık": ("Ganyan", "Günün en güçlü favorileri (piyasa/oran)", False),
    "Cesur Cemal": ("Ganyan", "Kalabalık sahada 10+ oranlı sürpriz denemesi", False),
    "Bitik Bilal": ("Ganyan", "İlk 6 koşuda favori; kaybettikçe bahsi 2'ye katlar (katlama riski)", True),
    "İkili İlhan": ("İkili", "Modelin ilk 2 tercihi (sırasız)", False),
    "Sıralı Sibel": ("Sıralı İkili", "Modelin 1. ve 2. tercihi sırasıyla", False),
    "Üçlü Ümit": ("Üçlü", "Modelin ilk 3 tercihinin 6 sırası", False),
    "Çifte Çağla": ("Çifte", "Art arda iki koşuda modelin 1. tercihleri", False),
    "Altılı Ayşe": ("Altılı", "Model olasılıklarıyla en çok 200 TL'lik altılı kuponu", False),
    "Kuponcu Kemal": ("Altılı", "Halkın AGF paylarıyla en çok 200 TL'lik altılı kuponu", False),
    "Rastgele Remzi": ("Ganyan", "Kontrol grubu: rastgele koşu, rastgele at", False),
}


def _persona_scorecard(state_conn, tracks):
    """15 sanal kumarbazın sabah (B_sabah_v10) ve canlı (C_canli_v10) izlerindeki ayrı karneleri."""
    agg = {}
    rows = state_conn.execute(
        "SELECT track, persona, stake_tl, settled, win, payout_tl FROM vb_bets "
        f"WHERE track IN (?, ?) AND bet_type NOT IN ({','.join('?' * len(EXTRA_TYPES))})",
        (*tracks, *EXTRA_TYPES),
    )
    for track, persona, stake, settled, win, payout in rows:
        if settled and win is None:
            continue
        kind = "morning" if track == tracks[0] else "live"
        st = agg.setdefault(persona, {}).setdefault(kind, {"n": 0, "hit": 0, "wait": 0, "stake": 0.0, "ret": 0.0})
        if not settled:
            st["wait"] += 1
            continue
        st["n"] += 1
        st["hit"] += int(win or 0)
        st["stake"] += float(stake or 0.0)
        st["ret"] += float(payout or 0.0)

    out = []
    ordered_names = list(PERSONA_META) + [p for p in sorted(agg) if p not in PERSONA_META]
    for name in ordered_names:
        if name not in agg:
            continue
        bet_lbl, rule, is_mart = PERSONA_META.get(name, ("", "", False))
        item = {"persona": name, "bet": bet_lbl, "rule": rule, "martingale": is_mart}
        for kind in ("morning", "live"):
            st = agg[name].get(kind)
            if not st:
                continue
            net = round(st["ret"] - st["stake"], 2)
            roi = round((net / st["stake"]) * 100.0, 1) if st["stake"] > 0 else None
            item[kind] = {
                "n": st["n"],
                "hit": st["hit"],
                "wait": st["wait"],
                "stake": round(st["stake"], 2),
                "ret": round(st["ret"], 2),
                "net": net,
                "roi": roi,
            }
        out.append(item)
    return out


def _scorecard(state_conn, tracks):
    """Gün gün karne: sayfadaki iki izin sonuçlanan paralı bahisleri. Parasız ek türler ve sayılmayanlar girmez.

    "best": günün en çok kazandıran tek tahmini (aynı tahmini yapan kumarbazlar toplanır); net tek vuruşa
    dayanıyorsa okuyan görsün."""
    days, wins = {}, {}
    rows = state_conn.execute(
        "SELECT track, race_id, bet_type, combo, stake_tl, settled, win, payout_tl FROM vb_bets "
        f"WHERE track IN (?, ?) AND bet_type NOT IN ({','.join('?' * len(EXTRA_TYPES))})",
        (*tracks, *EXTRA_TYPES),
    )
    for track, race_id, bet_type, combo, stake, settled, win, payout in rows:
        if settled and win is None:
            continue
        kind = "morning" if track == tracks[0] else "live"
        date = race_id[:10]
        s = days.setdefault(date, {}).setdefault(kind, {"n": 0, "hit": 0, "stake": 0.0, "ret": 0.0, "wait": 0})
        if not settled:
            s["wait"] += 1
            continue
        s["n"] += 1
        s["hit"] += win
        s["stake"] += stake
        s["ret"] += payout or 0.0
        if win:
            key = (date, kind, race_id.split("|")[0], bet_type, combo)
            wins[key] = wins.get(key, 0.0) + (payout or 0.0) - stake
    for (date, kind, rid, bet_type, _combo), net in wins.items():
        s = days[date][kind]
        if net > s.get("best", {}).get("net", 0):
            city, no = rid[11:].rsplit("_", 1)
            label = "ALTILI" if bet_type == "altili" else BET.get(bet_type, bet_type.upper())
            s["best"] = {"label": f"{city} {no}. koşu {label}", "net": net}
    return [{"date": d, **days[d]} for d in sorted(days, reverse=True)]


def _load_model_probs(conns, date_str, model_version="v10_hlb"):
    """{(race_id, prog_no): p_win} — verilen DB'lerden sırayla okur (sonraki öncekini ezer)."""
    out = {}
    for conn in conns:
        if conn is None:
            continue
        try:
            rows = conn.execute(
                "SELECT race_id, prog_no, p_win FROM predictions_v5 "
                "WHERE model_version = ? AND race_id LIKE ? ORDER BY created_at",
                (model_version, f"{date_str}%"),
            ).fetchall()
        except sqlite3.OperationalError:
            continue
        for rid, pno, p_win in rows:
            if pno is not None and p_win is not None:
                out[(rid, int(pno))] = float(p_win)
    return out


def _day_pools(main_conn, races, date_str, prog_dir=None):
    """Günün tüm çok ayaklı havuzları (Altılı + programdaki 3'lü/4'lü/5'li/7'li Ganyan ve 7'li Plase)."""
    pools = []
    seen = set()
    try:
        alt_rows = main_conn.execute(
            "SELECT city, which, start_race, end_race FROM altili WHERE date = ? ORDER BY city, start_race",
            (date_str,),
        ).fetchall()
    except sqlite3.OperationalError:
        alt_rows = []
    for city, which, start, end in alt_rows:
        if start is None or end is None or end - start != 5:
            continue
        rids = [f"{date_str}_{city}_{n}" for n in range(int(start), int(end) + 1)]
        if any(rid not in races for rid in rids):
            continue
        key = (city, "altili", int(start))
        if key in seen:
            continue
        seen.add(key)
        post = races[rids[0]][2]
        label = f"{which}. ALTILI GANYAN" if which else "ALTILI GANYAN"
        pools.append({
            "id": f"{city}|altili|{int(start)}",
            "kind": "altili",
            "name": label,
            "bet_name": "ALTILI",
            "city": city,
            "start": int(start),
            "end": int(end),
            "post": post,
            "race_ids": rids,
            "unit_tl": float(ALT_UNIT_TL),
        })
    if prog_dir and Path(prog_dir).is_dir():
        for city, tok, nos in offered(prog_dir, date_str):
            m = _MULTI_RE.match(tok)
            if not m or m.group(1) not in MULTI:
                continue
            bet_type, _n, _max_c = MULTI[m.group(1)]
            rids = [f"{date_str}_{city}_{n}" for n in nos]
            if any(rid not in races for rid in rids):
                continue
            key = (city, bet_type, int(nos[0]))
            if key in seen:
                continue
            seen.add(key)
            post = races[rids[0]][2]
            pools.append({
                "id": f"{city}|{bet_type}|{int(nos[0])}",
                "kind": bet_type,
                "name": tok,
                "bet_name": tok,
                "city": city,
                "start": int(nos[0]),
                "end": int(nos[-1]),
                "post": post,
                "race_ids": rids,
                "unit_tl": 1.0,
            })
    kind_rank = {"altili": 0, "g5": 1, "g4": 2, "g3": 3, "g7": 4, "p7": 5}
    pools.sort(key=lambda x: (x["post"] or "99:99", x["city"], kind_rank.get(x["kind"], 9), x["start"]))
    return pools


def day_results_data(main_conn, date_str):
    """Bir günün sonuç ve resmî TJK ikramiye özeti (Firestore days/YYYY-MM-DD belgesi için).

    Kayıtlı kullanıcı kuponlarının geçmiş/güncel günlerde otomatik tuttu/tutmadı hesabında kullanılır.
    """
    races_out = {}
    for rid, city, no, post, status in main_conn.execute(
        "SELECT race_id, city, race_no, post_time, COALESCE(status, '') FROM races WHERE date = ? ORDER BY post_time, race_id",
        (date_str,),
    ):
        races_out[rid] = {
            "city": city, "no": int(no), "post": post, "status": status,
            "finish": [], "scratched": [], "ganyan": {},
        }
    for rid, pno, fin, gny, scr in main_conn.execute(
        "SELECT ru.race_id, ru.prog_no, ru.finish, ru.ganyan, COALESCE(ru.scratched, 0) "
        "FROM runners ru JOIN races r USING(race_id) WHERE r.date = ? AND ru.prog_no IS NOT NULL "
        "ORDER BY CASE WHEN ru.finish IS NULL OR ru.finish < 1 THEN 999 ELSE ru.finish END, ru.prog_no",
        (date_str,),
    ):
        item = races_out.get(rid)
        if item is None:
            continue
        p = int(pno)
        if scr:
            item["scratched"].append(p)
            continue
        if item["status"] == "result" and fin is not None and int(fin) >= 1:
            item["finish"].append(p)
        if gny is not None and float(gny) > 0:
            item["ganyan"][str(p)] = round(float(gny), 2)

    altili_out = []
    try:
        for city, which, start, end, legs_raw, pay in main_conn.execute(
            "SELECT city, which, start_race, end_race, legs, payout FROM altili WHERE date = ? ORDER BY city, start_race",
            (date_str,),
        ):
            legs = None
            if legs_raw:
                try:
                    legs = json.loads(legs_raw)
                except Exception:
                    legs = None
            altili_out.append({
                "city": city,
                "which": which,
                "start": None if start is None else int(start),
                "end": None if end is None else int(end),
                "legs": legs,
                "payout": None if pay is None else round(float(pay), 2),
            })
    except sqlite3.OperationalError:
        pass

    bets_out = {}
    try:
        for rid, bet, combo, pay in main_conn.execute(
            "SELECT b.race_id, b.bet, b.combo, b.payout FROM bets b JOIN races r USING(race_id) "
            "WHERE r.date = ? AND b.payout IS NOT NULL AND b.payout > 0",
            (date_str,),
        ):
            bets_out.setdefault(rid, {}).setdefault(bet, []).append([combo, round(float(pay), 2)])
    except sqlite3.OperationalError:
        pass

    return {"date": date_str, "races": races_out, "altili": altili_out, "bets": bets_out}


def page_data(main_conn, state_conn, date_str, now=None, track="B_sabah_v10", live_track="C_canli_v10", offers=None,
              scratched=None, pred_conns=None, prog_dir=None, model_version="v10_hlb"):
    """Web sayfasının (site/index.html) okuduğu JSON: günün koşuları ve sonuçları, her koşunun bahisleri ve
    tuttu/tutmadı bilgisi, altılı ve çoklu kuponlar (ayak ayak), artı kupon kurucu için tüm at olasılıkları."""
    now = now or datetime.datetime.now(ZoneInfo("Europe/Istanbul"))
    races = _races(main_conn, date_str)
    finish = {}       # sonucu yazılmış koşu -> [(derece, at no)]
    for rid, pno, pos in main_conn.execute(
        "SELECT ru.race_id, ru.prog_no, ru.finish FROM runners ru JOIN races r USING(race_id) "
        "WHERE r.date = ? AND r.status = 'result' AND ru.finish >= 1 AND ru.prog_no IS NOT NULL "
        "AND COALESCE(ru.scratched, 0) = 0 ORDER BY ru.finish, ru.prog_no",
        (date_str,),
    ):
        finish.setdefault(rid, []).append((int(pos), int(pno)))
    names, out_db, by_race_progs, runner_meta = {}, set(), {}, {}
    runner_cols = {r[1] for r in main_conn.execute("PRAGMA table_info(runners)")}
    opt_cols = [c for c in ("jockey", "weight", "gate", "hp", "son6", "kgs", "ganyan") if c in runner_cols]
    sel_sql = "SELECT ru.race_id, ru.prog_no, ru.name, COALESCE(ru.scratched, 0)"
    if opt_cols:
        sel_sql += ", " + ", ".join(f"ru.{c}" for c in opt_cols)
    sel_sql += " FROM runners ru JOIN races r USING(race_id) WHERE r.date = ? AND ru.prog_no IS NOT NULL ORDER BY ru.prog_no"
    for row in main_conn.execute(sel_sql, (date_str,)):
        rid, pno, name, scr = row[:4]
        p = int(pno)
        names[(rid, p)] = name
        by_race_progs.setdefault(rid, []).append(p)
        if scr:
            out_db.add((rid, p))
        if opt_cols:
            runner_meta[(rid, p)] = dict(zip(opt_cols, row[4:]))
    agf, ganyan_live = {}, {}   # en son AGF % ve canlı ganyan oranı
    for rid, pno, pct, glive in main_conn.execute(
        "SELECT s.race_id, s.prog_no, s.agf_pct, s.ganyan_live FROM agf_snapshots s JOIN races r USING(race_id) "
        "WHERE r.date = ? ORDER BY s.captured_at", (date_str,),
    ):
        key = (rid, int(pno))
        if pct is not None and float(pct) > 0:
            agf[key] = float(pct)
        if glive is not None and float(glive) > 0:
            ganyan_live[key] = float(glive)
    p_map = _load_model_probs([*(pred_conns or ()), state_conn], date_str, model_version=model_version)

    def horse(rid, pno):
        city, no, _post = races.get(rid, ("?", None, None))
        out = (rid, pno) in out_db or (city, no, pno) in (scratched or ())
        return {"n": pno, "name": names.get((rid, pno)), "agf": agf.get((rid, pno)), "out": out}

    def race_runners(rid):
        city, no, _post = races.get(rid, ("?", None, None))
        out_list = []
        for pno in by_race_progs.get(rid, ()):
            is_out = (rid, pno) in out_db or (city, no, pno) in (scratched or ())
            pv = p_map.get((rid, pno))
            av = agf.get((rid, pno))
            item = {
                "n": pno,
                "name": names.get((rid, pno)),
                "p": None if pv is None else round(pv, 4),
                "agf": None if av is None else round(float(av), 2),
                "out": is_out,
            }
            meta = runner_meta.get((rid, pno)) or {}
            if meta.get("jockey"):
                item["jk"] = str(meta["jockey"]).strip()
            if meta.get("weight") is not None:
                item["kg"] = round(float(meta["weight"]), 1)
            if meta.get("gate") is not None:
                item["st"] = int(meta["gate"])
            if meta.get("hp") is not None:
                item["hp"] = round(float(meta["hp"]), 1)
            if meta.get("son6"):
                item["s6"] = str(meta["son6"]).strip()
            if meta.get("kgs") is not None:
                item["kgs"] = int(meta["kgs"])
            gv = ganyan_live.get((rid, pno))
            if gv is None and meta.get("ganyan") is not None and float(meta["ganyan"]) > 0:
                gv = float(meta["ganyan"])
            if gv is not None:
                item["g"] = round(float(gv), 2)
            out_list.append(item)
        return out_list

    by_id = {}
    for rid, city, no, post, breed, distance, surface, cls in main_conn.execute(
        "SELECT race_id, city, race_no, post_time, breed, distance, surface, cls FROM races "
        "WHERE date = ? AND COALESCE(status, '') != 'cancelled'", (date_str,),
    ):
        info = [f"{distance} m" if distance else "", surface or "",
                {"Ingiliz": "İngiliz", "Arap": "Arap"}.get(breed, ""), (cls or "").strip()]
        by_id[rid] = {"id": rid, "city": city, "no": no, "post": post, "info": " · ".join(x for x in info if x),
                      "star": False, "live": [], "morning": [], "result": [p for _, p in finish.get(rid, [])[:3]],
                      "runners": race_runners(rid)}
    altili, multi = [], []
    rows = state_conn.execute(
        "SELECT track, persona, race_id, bet_type, combo, stake_tl, settled, win, payout_tl FROM vb_bets "
        "WHERE track IN (?, ?) AND race_id LIKE ? ORDER BY id",
        (track, live_track, f"{date_str}%"),
    )
    for row_track, persona, race_id, bet_type, combo_raw, stake, settled, win, payout in rows:
        legs = race_id.split("|")
        first = by_id.get(legs[0])
        if first is None or not _playable(offers or {}, races, race_id, bet_type):
            continue
        combo = json.loads(combo_raw)
        res = None if not settled else "void" if win is None else "win" if win else "lose"
        pay = _shown_payout(bet_type, combo, stake, payout or 0.0) if res == "win" else None
        out = {"res": res, "pay": None if pay is None else round(pay, 2)}
        if bet_type == "altili" or bet_type in MULTI_TYPES:
            top = 2 if bet_type == "p7" else 1          # 7'li plasede ilk iki
            hits = [bool(set(sel) & {p for pos, p in finish[rid] if pos <= top}) if rid in finish else None
                    for rid, sel in zip(legs, combo["selected"])]
            item = {"persona": persona, "city": first["city"], "post": first["post"], "start": first["no"],
                    "end": races.get(legs[-1], ("?", "?", "?"))[1], "legs": combo["selected"], "hits": hits,
                    "horses": [[horse(rid, n) for n in sel] for rid, sel in zip(legs, combo["selected"])], **out}
            if bet_type == "altili":
                altili.append({**item, "cost": round(stake)})
            else:
                multi.append({**item, "name": combo["bet"], "combos": combo["combos"]})
            continue
        nums = combo["selected"] if bet_type in EXTRA_TYPES else combo
        if bet_type == "cifte":
            nos = [races.get(r, ("?", "?", "?"))[1] for r in legs]
            label, picks = f"ÇİFTE ({nos[0]}-{nos[-1]}. koşu)", [horse(r, n) for r, n in zip(legs, nums)]
        else:
            label = BET.get(bet_type) or LABELS.get(bet_type, bet_type.upper())
            picks = [horse(legs[0], n) for n in nums]
        if len(picks) == 1 and picks[0]["out"]:
            continue                            # tek atlık bahiste at koşmuyorsa oynanacak bir şey yok
        live = row_track == live_track
        first["live" if live else "morning"].append(
            {"persona": persona, "desc": _desc(races, race_id, bet_type, combo_raw), "type": label, "picks": picks, **out}
        )
        if live and persona == "Değerci Deniz":
            first["star"] = True
    have = {c["city"] for c in altili + multi}      # akşam hipodromunun kuponu ilk koşuya LATE_MIN dk kala gelir
    late = [{"city": city, "post": post, "at": (datetime.datetime.strptime(post, "%H:%M")
                                                - datetime.timedelta(minutes=LATE_MIN)).strftime("%H:%M")}
            for city, post in sorted(evening_cities(main_conn, date_str).items()) if city not in have]
    order = lambda x: (x["post"] or "99:99", x["city"], x["start"])
    return {
        "date": date_str,
        "generated_at": now.isoformat(timespec="seconds"),
        "races": sorted(by_id.values(), key=lambda r: (r["post"] or "99:99", r["city"], r["no"])),
        "altili": sorted(altili, key=order),
        "multi": sorted(multi, key=order),
        "pools": _day_pools(main_conn, races, date_str, prog_dir=prog_dir),
        "late": late,
        "karne": _scorecard(state_conn, (track, live_track)),
        "personas_karne": _persona_scorecard(state_conn, (track, live_track)),
    }

def build_messages(main_conn, state_conn, date_str, track, offers=None):
    rows = state_conn.execute(
        "SELECT persona, race_id, bet_type, combo, stake_tl FROM vb_bets "
        "WHERE track = ? AND (race_id LIKE ? OR race_id LIKE ?) ORDER BY persona",
        (track, f"{date_str}%", f"%{date_str}%"),
    ).fetchall()
    races = _races(main_conn, date_str)

    by_city = {}
    altili_lines = []
    multi = {}          # şehir -> kumarbaz -> [(ilk ayak, satır)]
    for persona, race_id, bet_type, combo_raw, stake in rows:
        first_rid = race_id.split("|")[0]
        if not _playable(offers or {}, races, race_id, bet_type):
            continue
        if bet_type in MULTI_TYPES:
            city, start, _ = races.get(first_rid, ("?", 0, "?"))
            combo = json.loads(combo_raw)
            legs = " / ".join("-".join(str(n) for n in sel) for sel in combo["selected"])
            end = races.get(race_id.split("|")[-1], ("?", "?", "?"))[1]
            multi.setdefault(city, {}).setdefault(persona, []).append(
                (start, f"• {combo['bet']} ({start}-{end}. koşu, {combo['combos']} komb.): {legs}")
            )
            continue
        if bet_type == "altili":
            city = races.get(first_rid, ("?", "?", "?"))[0]
            altili_lines.append(
                f"*{persona}* ({city}, {stake:.0f} TL):\n{_format_combo(bet_type, combo_raw)}"
            )
            continue
        city, race_no, post_time = races.get(first_rid, ("?", "?", "?"))
        desc = _desc(races, race_id, bet_type, combo_raw)
        by_city.setdefault(city, {}).setdefault((race_no, post_time), []).append(
            f"{persona}: {desc}"
        )

    messages = []
    for city, race_map in sorted(by_city.items()):
        lines = [f"\U0001F40E *TJK Kupon Önerileri — {date_str} | {city.upper()}*",
                 f"_({TRACK_SOURCE.get(track, track)}, kağıt üstü simülasyon — gerçek para değil)_", ""]
        for (race_no, post_time), picks in sorted(race_map.items()):
            lines.append(f"*{race_no}. Koşu ({post_time})*")
            for p in picks:
                lines.append(f"• {p}")
            lines.append("")
        lines.append(
            "_Bilgilendirme: İstatistiksel simülasyondur, gerçek para içermez. "
            "Resmi bahisler yalnızca TJK ve yetkili bayiler üzerinden oynanır._"
        )
        messages.append(("\n".join(lines), city))

    if altili_lines:
        text = "\n\n".join(
            [f"\U0001F3C7 *Altılı Ganyan Önerileri — {date_str}*", ""] + altili_lines
            + ["", "_Bilgilendirme: İstatistiksel simülasyondur, gerçek para içermez._"]
        )
        messages.append((text, "Altılı"))

    for city, by_persona in sorted(multi.items()):
        lines = [f"\U0001F3AF *Çoklu Ganyan / Plase — {date_str} | {city.upper()}*",
                 "_(ayaklar / ile ayrılır, kağıt üstü simülasyon — gerçek para değil)_"]
        for persona, items in sorted(by_persona.items()):
            lines += ["", f"*{persona}*"] + [line for _, line in sorted(items)]
        messages.append(("\n".join(lines), f"Çoklu — {city}"))

    return messages


def build_live_messages(main_conn, state_conn, date_str, track="C_canli_v10", offers=None):
    """Koşu başına bir mesaj, en yeni koşu en üstte. ⭐: Değerci Deniz'in oynadığı (model kalabalıktan
    belirgin ayrıştığı) koşu."""
    rows = state_conn.execute(
        "SELECT race_id, persona, bet_type, combo FROM vb_bets WHERE track = ? AND race_id LIKE ? ORDER BY id",
        (track, f"{date_str}%"),
    ).fetchall()
    races = _races(main_conn, date_str)
    by_race = {}
    for race_id, persona, bet_type, combo_raw in rows:
        if not _playable(offers or {}, races, race_id, bet_type):
            continue
        by_race.setdefault(race_id, []).append((persona, _format_combo(bet_type, combo_raw)))

    messages = []
    ordered = sorted(by_race, key=lambda rid: (races.get(rid, ("?", 0, ""))[2] or "", rid), reverse=True)
    for rid in ordered:
        city, race_no, post_time = races.get(rid, ("?", "?", "?"))
        star = "⭐ " if any(p == "Değerci Deniz" for p, _ in by_race[rid]) else ""
        lines = [f"{star}\U0001F534 *CANLI — {city.upper()} {race_no}. Koşu ({post_time})*",
                 "_(koşu öncesi AGF + v10_hlb, kağıt üstü simülasyon — gerçek para değil)_", ""]
        lines += [f"• {persona}: {desc}" for persona, desc in by_race[rid]]
        messages.append(("\n".join(lines), f"{star}CANLI — {city} {race_no}. koşu ({post_time})"))
    return messages


def wa_link(text, phone=""):
    return f"https://wa.me/{phone}?text={urllib.parse.quote(text)}"


def markdown(date_str, messages):
    """Telefondan açılıp dokunulacak sayfa: her mesaj için bir gönderme linki ve metnin önizlemesi."""
    lines = [f"# Günün kuponları — {date_str}", ""]
    if not messages:
        lines.append("Bu gün için kayıtlı bahis yok.")
    for text, label in messages:
        lines += [f"## {label}", "", f"**[📲 WhatsApp'ta gönder]({wa_link(text)})**", "", "```", text, "```", ""]
    return "\n".join(lines) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--main-db", default="data/ganyan.db")
    ap.add_argument("--state-db", default="state/forward_v5.db")
    ap.add_argument("--date", required=True)
    ap.add_argument("--track", default="B_sabah_v10")
    ap.add_argument("--out", help="Linkleri bu markdown dosyasına yaz")
    ap.add_argument("--json", help="Web sayfasının verisini bu dosyaya yaz")
    ap.add_argument("--day-results", help="Günün sonuç/ikramiye özetini bu JSON dosyasına yaz (Firestore days/ için)")
    ap.add_argument("--morning-db", action="append", default=[],
                    help="Sabah/akşam ek tahmin DB'si (v10_hlb p_win yedek kaynağı; birden çok kez verilebilir)")
    ap.add_argument("--prog-dir", default="data/raw/program", help="Günün program CSV'leri (açılmamış türler gizlenir)")
    ap.add_argument("--fetch-program", action="store_true", help="Eksik program CSV'lerini TJK'dan indir")
    ap.add_argument("phones", nargs="*", help="Alıcı numaraları, 90 ile başlayan, + olmadan (boşsa WhatsApp'ta seçilir)")
    args = ap.parse_args(argv)

    main_conn = sqlite3.connect(args.main_db)
    state_conn = sqlite3.connect(args.state_db)
    extra_pred_conns = [sqlite3.connect(p) for p in args.morning_db if p and Path(p).is_file()]
    try:
        if args.fetch_program:
            try:
                _fetch_programs(args.prog_dir, args.date,
                                sorted({city for city, _no, _post in _races(main_conn, args.date).values()}))
            except Exception as exc:
                print(f"[whatsapp] UYARI: program indirilemedi: {exc!r}")
        offers = _offers(args.prog_dir, args.date)
        messages = build_messages(main_conn, state_conn, args.date, args.track, offers=offers)

        if args.out:
            page = build_live_messages(main_conn, state_conn, args.date, offers=offers) + messages
            Path(args.out).write_text(markdown(args.date, page), encoding="utf-8")
            print(f"[whatsapp] yazıldı: {args.out} ({len(page)} mesaj)")

        # web verisi en sonda: buradaki bir hata KUPON.md'yi engellemesin
        if args.json:
            data = page_data(main_conn, state_conn, args.date, track=args.track, offers=offers,
                             scratched=_scratched(args.prog_dir, args.date),
                             pred_conns=extra_pred_conns, prog_dir=args.prog_dir)
            Path(args.json).write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            print(f"[whatsapp] yazıldı: {args.json} ({len(data['races'])} koşu, {len(data['pools'])} havuz)")

        if args.day_results:
            res_data = day_results_data(main_conn, args.date)
            Path(args.day_results).write_text(json.dumps(res_data, ensure_ascii=False), encoding="utf-8")
            print(f"[whatsapp] yazıldı: {args.day_results} ({len(res_data['races'])} koşu sonucu)")

        if args.out or args.json or args.day_results:
            return 0
    finally:
        for c in extra_pred_conns:
            c.close()

    if not messages:
        print(f"{args.date} / {args.track} için kayıtlı bahis bulunamadı.")
        return 1

    for text, label in messages:
        for phone in args.phones or [""]:
            target = phone or "kişiyi WhatsApp'ta seç"
            print(f"\n== {label} -> {target} ==")
            print(wa_link(text, phone))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
