"""Daily update script: fetch tomorrow's program and today/yesterday's results into SQLite."""
import argparse
import datetime
import os
import sys
import time
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ganyan.db import init_db, upsert_program, upsert_results
from ganyan.parse_program import parse_program_file
from ganyan.parse_results import parse_results_file
from ganyan.tjk import DELAY, domestic_cities, get, program_csv_url, results_csv_url

IST = ZoneInfo("Europe/Istanbul")


def _results_incomplete(conn, fn, ds, city):
    """True if the results CSV is missing, has fewer races than the program, or DB still has unfinished races."""
    if not os.path.exists(fn):
        return True
    n_prog = conn.execute("SELECT COUNT(*) FROM races WHERE date = ? AND city = ?", (ds, city)).fetchone()[0]
    if _race_count(fn) < n_prog:
        return True
    n_open = conn.execute(
        "SELECT COUNT(*) FROM races WHERE date = ? AND city = ? AND COALESCE(status, '') NOT IN ('result', 'cancelled')",
        (ds, city),
    ).fetchone()[0]
    return n_open > 0


def _race_count(fn):
    with open(fn, encoding="utf-8-sig", errors="replace") as f:
        return f.read().count("Kosu :")


def _finished_only(parsed, ds, city):
    """Today's CSV may be half-published: keep only races whose GANYAN is paid, so none is marked cancelled early."""
    paid = {b["race_id"] for b in parsed["bets"] if b["bet"] == "GANYAN"}
    done = {r["race_id"] for r in parsed["races"] if r["status"] == "result" and r["race_id"] in paid}
    return {
        "races": [r for r in parsed["races"] if r["race_id"] in done],
        "runners": [x for x in parsed["runners"] if x["race_id"] in done],
        "bets": [b for b in parsed["bets"] if b["race_id"] in done],
        "altili": [a for a in parsed["altili"] if f"{ds}_{city}_{a['end_race']}" in done],
    }


def update_daily(date_str, db_path="data/ganyan.db", res_dir="data/raw/results", prog_dir="data/raw/program", fetch=True):
    os.makedirs(res_dir, exist_ok=True)
    os.makedirs(prog_dir, exist_ok=True)
    conn = init_db(db_path)

    d = datetime.date.fromisoformat(date_str)
    d_prev = d - datetime.timedelta(days=1)
    d_next = d + datetime.timedelta(days=1)

    # 1. Program CSVs for d and d+1
    for prog_d in (d, d_next):
        ds = prog_d.isoformat()
        cities = domestic_cities(prog_d, page_type="GunlukYarisProgrami") if fetch else []
        for city in cities:
            fn = os.path.join(prog_dir, f"{ds}_{city}.csv")
            if fetch and not os.path.exists(fn):
                st, data = get(program_csv_url(prog_d, city))
                time.sleep(DELAY)
                if st == 200 and data:
                    open(fn, "wb").write(data)
            if os.path.exists(fn) and os.path.getsize(fn) > 0:
                parsed = parse_program_file(fn, date=ds, city=city)
                upsert_program(conn, parsed)

    # 2. Results CSVs for d-1 and d
    today_ist = datetime.datetime.now(IST).date()
    for res_d in (d_prev, d):
        ds = res_d.isoformat()
        cities = domestic_cities(res_d, page_type="GunlukYarisSonuclari") if fetch else []
        for city in cities:
            fn = os.path.join(res_dir, f"{ds}_{city}.csv")
            if fetch and _results_incomplete(conn, fn, ds, city):
                bust = int(time.time()) if res_d >= today_ist else None
                st, data = get(results_csv_url(res_d, city, cache_bust=bust))
                time.sleep(DELAY)
                if st == 200 and data:
                    open(fn, "wb").write(data)
            if os.path.exists(fn) and os.path.getsize(fn) > 0:
                parsed = parse_results_file(fn, date=ds, city=city)
                if res_d >= today_ist:
                    parsed = _finished_only(parsed, ds, city)
                upsert_results(conn, parsed)

    conn.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", required=True, help="YYYY-MM-DD")
    ap.add_argument("--db", default="data/ganyan.db")
    ap.add_argument("--no-fetch", action="store_true")
    args = ap.parse_args()
    update_daily(args.date, db_path=args.db, fetch=not args.no_fetch)


if __name__ == "__main__":
    main()
