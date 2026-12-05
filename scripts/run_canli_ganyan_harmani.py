#!/usr/bin/env python3
"""Canlı ganyan harmanı ölçümü: p ∝ p_v10 · (p_canlı / p_agf)^β  (docs/CANLI_GANYAN_BULGULAR.md).

Salt-okunur, yalnız standart kütüphane. Girdi: ana ganyan.db ve ileri-test forward_v5.db.
Canlı oran ve AGF, v10 tahmini yazıldığı anda var olan son anlık kayıttan alınır; kapanış oranı
yalnız tanı ve ödeme için kullanılır, β hiçbir zaman canlı ölçümde ona göre ayarlanmaz.
"""
import argparse
import datetime as dt
import math
import pathlib
import random
import sqlite3

IST = dt.timezone(dt.timedelta(hours=3))
BETAS = [i / 100 for i in range(-100, 201)]


def ts(s):
    d = dt.datetime.fromisoformat(s)
    return d if d.tzinfo else d.replace(tzinfo=IST)


def ro(path):
    return sqlite3.connect(pathlib.Path(path).resolve().as_uri() + "?mode=ro", uri=True)


def avg(x):
    return sum(x) / len(x)


def norm(v):
    s = sum(v)
    return [x / s for x in v]


def argmax(p):
    return max(range(len(p)), key=p.__getitem__)


def ll(p, winners):
    return avg([-math.log(max(p[i], 1e-6)) for i in winners])


def agf_group(main, date, city, race_no, captured):
    """Anlık kayıt anında koşuyu kapsayan altılı(lar) başlamış mıydı?"""
    started = []
    for start, end in main.execute("SELECT start_race, end_race FROM altili WHERE date=? AND city=?", (date, city)):
        if start <= race_no <= end:
            (post,) = main.execute(
                "SELECT post_time FROM races WHERE date=? AND city=? AND race_no=?", (date, city, start)
            ).fetchone()
            started.append(ts(f"{date}T{post}:00") < captured)
    if not started:
        return "altili_disi"
    return "basladi" if all(started) else ("karisik" if any(started) else "baslamadi")


def load(main, fwd, until, extra_winners):
    preds = {}
    for rid, pno, p, created in fwd.execute(
        "SELECT race_id, prog_no, p_win, created_at FROM predictions_v5 WHERE model_version='v10_hlb'"
    ):
        d = preds.setdefault(rid, {"p": {}, "cut": created})
        d["p"][int(pno)] = p
        d["cut"] = min(d["cut"], created)

    races = []
    for rid in sorted(preds):
        d = preds[rid]
        date, city, race_no, post_time = main.execute(
            "SELECT date, city, race_no, post_time FROM races WHERE race_id=?", (rid,)
        ).fetchone()
        if until and date > until:
            continue
        run = {
            int(pno): (finish, gny, scratched, agf_close)
            for pno, finish, gny, scratched, agf_close in main.execute(
                "SELECT prog_no, finish, ganyan, COALESCE(scratched, 0), agf_close FROM runners WHERE race_id=?", (rid,)
            )
        }
        act = sorted(k for k, v in run.items() if not v[2])
        winners = [k for k in act if run[k][0] == 1] or extra_winners.get(rid, [])
        if not winners or not all(k in d["p"] for k in act):
            continue
        post, cut = ts(f"{date}T{post_time}:00"), ts(d["cut"]) + dt.timedelta(seconds=30)
        caps = [c for (c,) in main.execute("SELECT DISTINCT captured_at FROM agf_snapshots WHERE race_id=?", (rid,))]
        pre = [c for c in caps if ts(c) <= cut and ts(c) < post]
        if not pre:
            continue
        cap = max(pre, key=ts)
        snap = {
            int(pno): (agf, live)
            for pno, agf, live in main.execute(
                "SELECT prog_no, agf_pct, ganyan_live FROM agf_snapshots WHERE race_id=? AND captured_at=?", (rid, cap)
            )
        }

        def column(i):
            vals = [snap.get(k, (None, None))[i] for k in act]
            return vals if all(v and v > 0 for v in vals) else None

        agf, live = column(0), column(1)
        if agf is None:
            continue
        close = [run[k][1] for k in act]
        agf_close = [run[k][3] for k in act]
        races.append({
            "rid": rid, "date": date, "act": act, "run": run,
            "w": [act.index(k) for k in winners],
            "pv": norm([d["p"][k] for k in act]),
            "pa": norm(agf),
            "pg": norm([1 / x for x in live]) if live else None,
            "pc": norm([1 / x for x in close]) if all(close) else None,
            "live": live,
            "mtp": (post - ts(cap)).total_seconds() / 60,
            "later": any(cut < ts(c) < post for c in caps),
            "grp": agf_group(main, date, city, race_no, ts(cap)),
            "agfdiff": max(abs(a - b) for a, b in zip(agf, agf_close)) if all(x is not None for x in agf_close) else None,
        })
    return races


def blend(r, beta, src="pg"):
    lp = [math.log(max(v, 1e-9)) + beta * (math.log(g) - math.log(a)) for v, g, a in zip(r["pv"], r[src], r["pa"])]
    top = max(lp)
    return norm([math.exp(x - top) for x in lp])


def free_blend(r, a, c):
    lp = [a * math.log(max(v, 1e-9)) + c * math.log(g) for v, g in zip(r["pv"], r["pg"])]
    top = max(lp)
    return norm([math.exp(x - top) for x in lp])


def bootstrap(diff, days, n=10000):
    """%95 güven aralığı: koşu bazlı ve gün kümeli."""
    rng = random.Random(0)
    size = len(diff)
    by_race = sorted(sum(diff[rng.randrange(size)] for _ in range(size)) / size for _ in range(n))
    groups = [[v for v, d in zip(diff, days) if d == day] for day in sorted(set(days))]
    by_day = sorted(
        avg([v for _ in groups for v in groups[rng.randrange(len(groups))]]) for _ in range(n)
    )
    lo, hi = int(0.025 * n), int(0.975 * n)
    return (by_race[lo], by_race[hi]), (by_day[lo], by_day[hi])


def out_of_sample(table, base, days, allowed, walk_forward):
    """Her gün için parametreyi diğer (ya da yalnız önceki) günlerden seç; (fark, gün, indeks, seçim)."""
    uniq = sorted(set(days))
    diff, dd, idx, chosen = [], [], [], {}
    for day in (uniq[2:] if walk_forward else uniq):
        train = [i for i, d in enumerate(days) if (d < day if walk_forward else d != day)]
        j = min(allowed, key=lambda k: sum(table[i][k] for i in train))
        chosen[day] = j
        for i, d in enumerate(days):
            if d == day:
                diff.append(table[i][j] - base[i])
                dd.append(day)
                idx.append(i)
    return diff, dd, idx, chosen


def evaluate(races, src, label):
    table = [[ll(blend(r, b, src), r["w"]) for b in BETAS] for r in races]
    days = [r["date"] for r in races]
    base = [ll(r["pv"], r["w"]) for r in races]
    cols = [avg([row[j] for row in table]) - avg(base) for j in range(len(BETAS))]
    best = min(range(len(BETAS)), key=cols.__getitem__)
    print(f"\n## {label} ({len(races)} koşu)")
    print(f"örnek-içi en iyi β={BETAS[best]:.2f} ΔLL {cols[best]:+.4f} (iyimser)")
    print("  " + "  ".join(f"β={b}:{cols[BETAS.index(b)]:+.4f}" for b in (-0.2, 0.1, 0.2, 0.3, 0.5, 1.0)))
    for name, wf in (("ileri-yürüyen (ilk 2 gün ısınma)", True), ("bir günü dışarıda bırak", False)):
        if wf and len(set(days)) < 3:
            continue
        diff, dd, idx, chosen = out_of_sample(table, base, days, range(len(BETAS)), wf)
        v10 = avg([base[i] for i in idx])
        by_race, by_day = bootstrap(diff, dd)
        top_v = sum(argmax(races[i]["pv"]) in races[i]["w"] for i in idx)
        top_b = sum(argmax(blend(races[i], BETAS[chosen[days[i]]], src)) in races[i]["w"] for i in idx)
        print(f"{name}: {len(idx)} koşu | v10 {v10:.4f} -> harman {v10 + avg(diff):.4f} | ΔLL {avg(diff):+.4f}")
        print("  %95 GA koşu [{:+.4f}, {:+.4f}] gün [{:+.4f}, {:+.4f}] | ilk tercih v10 {} harman {}".format(
            *by_race, *by_day, top_v, top_b))


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--main-db", default="data/ganyan.db")
    ap.add_argument("--state-db", default="data/forward_v5.db")
    ap.add_argument("--until", help="Son yarış günü YYYY-MM-DD")
    ap.add_argument("--sonuc", action="append", default=[], metavar="KOSU_ID=PROG",
                    help="Veritabanında sonucu henüz olmayan koşunun kazananı")
    args = ap.parse_args(argv)
    extra = {}
    for item in args.sonuc:
        rid, pno = item.split("=")
        extra.setdefault(rid, []).append(int(pno))

    main_db, state_db = ro(args.main_db), ro(args.state_db)
    every = load(main_db, state_db, args.until, extra)
    races = [r for r in every if r["pg"]]
    closed = [r for r in races if r["pc"]]
    print(f"AGF'li ileri-test koşusu {len(every)}: AGF LL {avg([ll(r['pa'], r['w']) for r in every]):.4f}, "
          f"v10 LL {avg([ll(r['pv'], r['w']) for r in every]):.4f}")
    mtp = sorted(r["mtp"] for r in races)
    print(f"canlı ganyanı tam koşu {len(races)} ({races[0]['date']}…{races[-1]['date']}); kayıt start'a "
          f"{mtp[0]:.1f}/{mtp[len(mtp) // 2]:.1f}/{mtp[-1]:.1f} dk (en az/ortanca/en çok); "
          f"start öncesi ikinci kaydı olan {sum(r['later'] for r in races)}")
    for key, name in (("pa", "AGF"), ("pg", "canlı ganyan"), ("pv", "v10"), ("pc", "kapanış ganyan (oynanamaz)")):
        q = [r for r in races if r[key]]
        print(f"  {name:28s} LL {avg([ll(r[key], r['w']) for r in q]):.4f}  "
              f"ilk tercih {sum(argmax(r[key]) in r['w'] for r in q)}/{len(q)}")

    evaluate(races, "pg", "Harman: canlı ganyan")
    evaluate([r for r in races if r["grp"] == "basladi"], "pg", "Yalnız AGF'si donmuş ayaklar")
    evaluate([r for r in races if r["grp"] != "basladi"], "pg", "Diğer koşular")
    evaluate(closed, "pc", "TANI: kapanış ganyanıyla (oynanamaz)")

    keys = [(a / 20, c / 20) for a in range(6, 31) for c in range(-10, 17)]
    table = [[ll(free_blend(r, a, c), r["w"]) for a, c in keys] for r in races]
    base = [ll(r["pv"], r["w"]) for r in races]
    days = [r["date"] for r in races]
    print("\n## Serbest harman p ∝ v10^a · canlı^c")
    for name, allowed in (("yalnız sıcaklık (c=0)", [j for j, k in enumerate(keys) if k[1] == 0]),
                          ("v10 + canlı", list(range(len(keys))))):
        j = min(allowed, key=lambda k: sum(row[k] for row in table))
        diff, dd, _, _ = out_of_sample(table, base, days, allowed, False)
        by_race, _ = bootstrap(diff, dd)
        print(f"{name}: örnek-içi a,c={keys[j]} ΔLL {avg([row[j] for row in table]) - avg(base):+.4f} | "
              f"gün-dışarıda {avg(diff):+.4f} GA [{by_race[0]:+.4f}, {by_race[1]:+.4f}]")

    print("\n## AGF donması (anlık AGF − resmi kapanış AGF, en büyük at farkı)")
    for grp in ("baslamadi", "karisik", "basladi", "altili_disi"):
        q = sorted(r["agfdiff"] for r in races if r["grp"] == grp and r["agfdiff"] is not None)
        if q:
            print(f"  {grp:12s} n={len(q)} ortanca {q[len(q) // 2]:.2f} puan, aynı (<=0,05) {sum(x <= 0.05 for x in q)}")

    split = [r for r in races if argmax(r["pg"]) != argmax(r["pv"])]
    print(f"\ncanlı favori ≠ v10: {len(split)} koşu; canlı bildi {sum(argmax(r['pg']) in r['w'] for r in split)}, "
          f"v10 bildi {sum(argmax(r['pv']) in r['w'] for r in split)}")
    for key, name in (("pg", "canlı favori"), ("pv", "v10"), ("pa", "AGF favorisi")):
        ret = sum(r["run"][r["act"][argmax(r[key])]][1] for r in closed if argmax(r[key]) in r["w"])
        print(f"  düz ganyan {name:13s} ROI {100 * (ret / len(closed) - 1):+.1f}% ({len(closed)} koşu), "
              f"kapanış favorisiyle aynı {sum(argmax(r[key]) == argmax(r['pc']) for r in closed)}")
    moves = sorted(abs(math.log(r["run"][k][1] / live)) for r in closed for k, live in zip(r["act"], r["live"]))
    print(f"at başına oran değişimi (kayıt → kapanış): ortanca %{100 * (math.exp(moves[len(moves) // 2]) - 1):.0f}, "
          f"en oynak %10 > %{100 * (math.exp(moves[int(0.9 * len(moves))]) - 1):.0f}")


if __name__ == "__main__":
    main()
