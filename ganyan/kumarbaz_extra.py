"""Programdaki diğer bahis türleri: 3'lü/4'lü/5'li/7'li ganyan, 7'li plase, plase ikili, sıralı 5'li, tabela.

Bilet birim fiyatları doğrulanmadığı için kasaya yazılmaz (stake 0): yalnız tuttu/tutmadı ve tutunca resmî ikramiye.
Hangi koşuda hangi bahis olduğu program CSV'sinde koşunun altındaki bahis satırından okunur; çok ayaklı bahis
yalnız başladığı koşunun satırında geçer.
"""
import re
from itertools import permutations
from pathlib import Path

import numpy as np

from ganyan.allocator import allocate_coupon_a
from ganyan.kumarbaz_personas import Pick, hv, paid, parse_combo
from ganyan.parse_program import RACE_RE

# program adı (sıra numarasız) -> (bet_type, ayak sayısı, en çok kombinasyon)
MULTI = {
    "3'LÜ GANYAN": ("g3", 3, 12), "4'LÜ GANYAN": ("g4", 4, 24), "5'Lİ GANYAN": ("g5", 5, 48),
    "7'Lİ GANYAN": ("g7", 7, 160), "7'Lİ PLASE": ("p7", 7, 48),
}
# program adı -> (bet_type, kumarbaz, at sayısı)
SINGLE = {
    "PLASE İKİLİ": ("plase_ikili", "İkili İlhan", 2),
    "SIRALI 5 Lİ BAHİS": ("sirali5", "Sıralı Sibel", 5),
    "TABELA BAHİS": ("tabela", "Üçlü Ümit", 4),
    "TABELA BAHİS SIRASIZ": ("tabela_sirasiz", "Üçlü Ümit", 4),
}
MULTI_TYPES = tuple(v[0] for v in MULTI.values())
LABELS = {**{v[0]: k for k, v in MULTI.items()}, **{v[0]: k for k, v in SINGLE.items()}}
EXTRA_TYPES = tuple(LABELS)
# Akşam hipodromunun altılı/çoklu kuponu sabahın ham AGF'siyle değil, ilk koşuya LATE_MIN dk kala kesilir
# (AGF'nin kapanışa uzaklığı sabah ort. 16 puan, 60-90 dk kala 6 puan; sonrası az şey katıyor).
EVENING_FROM, LATE_MIN = "16:00", 60
COUPON_TYPES = ("altili", *MULTI_TYPES)
_MULTI_RE = re.compile(r"^(?:[12]\. )?([3457]'L[İÜ] (?:GANYAN|PLASE))$")


def city_of(race_id):
    return race_id.split("|")[0].rsplit("_", 2)[1]


def evening_cities(main_conn, date_str):
    """{şehir: ilk koşu saati}: ilk koşusu EVENING_FROM ya da sonrası olan hipodromlar."""
    return dict(main_conn.execute(
        "SELECT city, MIN(post_time) FROM races WHERE date = ? AND COALESCE(status, '') != 'cancelled' "
        "GROUP BY city HAVING MIN(post_time) >= ?", (date_str, EVENING_FROM),
    ))


def program_offers(path):
    """{koşu no: [bahis adı, ...]}"""
    out, race_no = {}, None
    for line in Path(path).read_text(encoding="utf-8-sig", errors="replace").splitlines():
        line = line.strip()
        m = RACE_RE.match(line)
        if m:
            race_no = int(m.group(1))
            continue
        tokens = [t.strip() for t in re.sub(r"^.*eküridir\.", "", line).split(";")]
        if race_no is not None and "GANYAN" in tokens and not re.match(r"^\d+;", line):
            out[race_no] = tokens
    return out


def offered(prog_dir, date_str):
    """(şehir, bahis adı, ayakların koşu numaraları) — o günün program dosyalarından."""
    for path in sorted(Path(prog_dir).glob(f"{date_str}_*.csv")):
        city = path.stem[len(date_str) + 1:]
        for race_no, tokens in sorted(program_offers(path).items()):
            for tok in tokens:
                m = _MULTI_RE.match(tok)
                if m and m.group(1) in MULTI:
                    yield city, tok, tuple(range(race_no, race_no + MULTI[m.group(1)][1]))
                elif tok in SINGLE:
                    yield city, tok, (race_no,)


def _leg_values(r, which, bet_type):
    arr = r.p if which == "model" else r.agfp
    val = [hv("plase", arr, [i]) for i in range(r.n)] if bet_type == "p7" else arr
    return [(int(pno), float(v), float(a)) for pno, v, a in zip(r.prog, val, r.agfp)]


def extra_picks(prog_dir, date_str, day_by_rid):
    """Çok ayaklılar Altılı Ayşe (model) ve Kuponcu Kemal (AGF); tek koşuluklar modelin ilk N atı."""
    picks = []
    for city, name, nos in offered(prog_dir, date_str):
        legs = [day_by_rid.get(f"{date_str}_{city}_{n}") for n in nos]
        if any(r is None for r in legs):
            continue
        rid = "|".join(r.rid for r in legs)
        if name in SINGLE:
            bet_type, persona, m = SINGLE[name]
            r = legs[0]
            if not r.hasp or r.n < m:
                continue
            sel = [int(r.prog[i]) for i in np.argsort(-r.p, kind="stable")[:m]]
            picks.append(Pick(persona, bet_type, rid, {"bet": name, "selected": sel}, float("nan"), float("nan"), 0.0))
            continue
        bet_type, _n, max_combos = MULTI[_MULTI_RE.match(name).group(1)]
        for persona, which in (("Altılı Ayşe", "model"), ("Kuponcu Kemal", "agf")):
            if not all(r.hasp if which == "model" else r.n > 0 and np.isfinite(r.agfp).all() for r in legs):
                continue
            c = allocate_coupon_a([_leg_values(r, which, bet_type) for r in legs], max_combos, unit_tl=1.0)
            if c["cost"] <= 0:
                continue
            combo = {"bet": name, "selected": c["selected"], "combos": int(c["cost"])}
            picks.append(Pick(persona, bet_type, rid, combo, c["hit_prob"], float("nan"), 0.0))
    return picks


def settle_extra(main_conn, bet_type, race_id, combo):
    """(tuttu mu, resmî ikramiye TL) · None: henüz sonuç yok · 'void': iptal ya da ödeme satırı yok.

    Çok ayaklı bahislerin ödeme satırı son ayağın koşusuna yazılıdır.
    """
    last = race_id.split("|")[-1]
    status = main_conn.execute("SELECT status FROM races WHERE race_id = ?", (last,)).fetchone()
    if status and status[0] == "cancelled":
        return "void"
    if not status or status[0] != "result":
        return None
    rows = [
        (parse_combo(c), float(pay))
        for c, pay in main_conn.execute("SELECT combo, payout FROM bets WHERE race_id = ? AND bet = ?", (last, combo["bet"]))
        if pay and pay > 0
    ]
    rows = [(pos, pay) for pos, pay in rows if pos is not None]
    if not rows:
        return "void"
    sel = combo["selected"]
    if bet_type in MULTI_TYPES:
        got = sum(pay for pos, pay in rows if len(pos) == len(sel) and all(set(s) & p for s, p in zip(sel, pos)))
    elif bet_type in ("plase_ikili", "tabela_sirasiz"):
        got = sum(pay for pos, pay in rows if any(paid([(pos, 1.0)], order) for order in permutations(sel)))
    else:
        got = paid(rows, sel)
    return (got > 0, got)
