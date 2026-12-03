#!/usr/bin/env python3
"""Sanal bayinin (run_virtual_bayi.py) gerçek günlük kupon önerilerinden tıklanabilir wa.me
linki üretir. API anahtarı/hesap gerekmez — link açıldığında WhatsApp'ta mesaj kutusu hazır
gelir, göndermeyi kullanıcı kendisi yapar.

Kullanım:
    python scripts/send_whatsapp_links.py --date 2026-12-02 [905XXXXXXXXX ...]
    (numara verilmezse link açılınca kişi/grup WhatsApp'ta seçilir; --out ile linkler dosyaya yazılır)
"""
import argparse
import json
import sqlite3
import sys
import urllib.parse
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))

from ganyan.kumarbaz_extra import EXTRA_TYPES, LABELS, MULTI_TYPES  # noqa: E402
from ganyan.kumarbaz_personas import BET  # noqa: E402

TRACK_SOURCE = {"B_sabah_v10": "sabah AGF + v10_hlb", "B_sabah_fund06": "sabah AGF + fund_06"}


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


def build_messages(main_conn, state_conn, date_str, track):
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
        if bet_type == "cifte" and "|" in race_id:
            second_rid = race_id.split("|")[1]
            race_no2 = races.get(second_rid, ("?", "?", "?"))[1]
            combo = json.loads(combo_raw)
            desc = f"ÇİFTE ({race_no}-{race_no2}. koşu): {combo[0]}-{combo[1]}"
        else:
            desc = _format_combo(bet_type, combo_raw)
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


def build_live_messages(main_conn, state_conn, date_str, track="C_canli_v10"):
    """Koşu başına bir mesaj, en yeni koşu en üstte. ⭐: Değerci Deniz'in oynadığı (model kalabalıktan
    belirgin ayrıştığı) koşu."""
    rows = state_conn.execute(
        "SELECT race_id, persona, bet_type, combo FROM vb_bets WHERE track = ? AND race_id LIKE ? ORDER BY id",
        (track, f"{date_str}%"),
    ).fetchall()
    races = _races(main_conn, date_str)
    by_race = {}
    for race_id, persona, bet_type, combo_raw in rows:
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
    ap.add_argument("phones", nargs="*", help="Alıcı numaraları, 90 ile başlayan, + olmadan (boşsa WhatsApp'ta seçilir)")
    args = ap.parse_args(argv)

    main_conn = sqlite3.connect(args.main_db)
    state_conn = sqlite3.connect(args.state_db)
    messages = build_messages(main_conn, state_conn, args.date, args.track)

    if args.out:
        page = build_live_messages(main_conn, state_conn, args.date) + messages
        Path(args.out).write_text(markdown(args.date, page), encoding="utf-8")
        print(f"[whatsapp] yazıldı: {args.out} ({len(page)} mesaj)")
        return 0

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
