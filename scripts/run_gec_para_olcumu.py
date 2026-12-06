#!/usr/bin/env python3
"""Geç para ve oran hızı ölçümü (docs/CANLI_GANYAN_BULGULAR.md §8). Salt-okunur, yalnız standart kütüphane.

Kurallar sonuçlara bakılmadan sabitlendi:
- Saatler planlanan koşu saati. q_X = o andaki 1/canlı ganyan, koşan atlarda toplam 1'e ölçeklenmiş.
- T-3: 2 <= kalan dk <= 4 aralığındaki en son kayıt. T-15: 15 <= kalan dk <= 20 aralığındaki en son kayıt.
- T-7,5: v10 tahmininin yazıldığı ana en yakın kayıt (en çok 90 sn uzak). Kalan dk < 2 hiçbir yerde kullanılmaz.
- Pencerelerden biri yoksa ya da koşan bir atın oranı eksikse koşu o sınamaya girmez.
- Seçim yalnız T-3'e kadar görülenle; ödeme resmi kapanış ganyanı.
Sınamalar (yalnız bu dördü): 1 oran düzeyi; 2 oran hızı p ∝ q3·(q3/q15)^b; 3 v10 sonrası geç para
p ∝ v10·(q3/q7,5)^b; 4 at bazında oran düşüşü kovaları.
Geçme şartı (2 ve 3): bir-günü-dışarıda ΔLL < 0, gün kümeli %95 GA sıfırı kapsamıyor, ileri-yürüyen de < 0.
Şart (4): kovanın (kazanan - beklenen) GA'sı sıfırı kapsamıyorsa iddia; yoksa yok.
"""
import argparse
import collections
import csv
import datetime as dt
import gzip
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from run_canli_ganyan_harmani import argmax, avg, bootstrap, ll, norm, out_of_sample, ro, ts  # noqa: E402

PARAMS = [i / 50 for i in range(-100, 151)]


def load_odds(oran_dir):
    """{race_id: {captured_at: (kalan_dk, {prog: ganyan}, {prog: agf})}}"""
    races = collections.defaultdict(dict)
    for path in sorted(pathlib.Path(oran_dir).glob("*/*.csv.gz")):
        with gzip.open(path, "rt", encoding="utf-8") as fh:
            for r in csv.DictReader(fh):
                cap = races[r["race_id"]].setdefault(r["captured_at"], (float(r["minutes_to_post"]), {}, {}))
                pno = int(r["prog_no"])
                if r["ganyan_live"]:
                    cap[1][pno] = float(r["ganyan_live"])
                if r["agf_pct"]:
                    cap[2][pno] = float(r["agf_pct"])
    return races


def window(caps, lo, hi):
    inside = [c for c in caps.values() if lo <= c[0] <= hi]
    return min(inside, key=lambda c: c[0]) if inside else None


def nearest(caps, moment, tolerance=90):
    usable = [(abs((ts(at) - moment).total_seconds()), c) for at, c in caps.items() if c[0] >= 2]
    gap, cap = min(usable, key=lambda x: x[0], default=(None, None))
    return cap if gap is not None and gap <= tolerance else None


def implied(cap, act):
    if cap is None or not all(cap[1].get(k, 0) > 0 for k in act):
        return None
    return norm([1 / cap[1][k] for k in act])


def load(odds, main, fwd, until, extra, since=None):
    v10 = {}
    for rid, pno, p, created in fwd.execute(
        "SELECT race_id, prog_no, p_win, created_at FROM predictions_v5 WHERE model_version='v10_hlb'"
    ):
        d = v10.setdefault(rid, {"p": {}, "cut": created})
        d["p"][int(pno)] = p
        d["cut"] = min(d["cut"], created)

    out = []
    for rid in sorted(odds):
        date = rid[:10]
        if (until and date > until) or (since and date < since):
            continue
        run = {
            int(pno): (finish, gny, scratched)
            for pno, finish, gny, scratched in main.execute(
                "SELECT prog_no, finish, ganyan, COALESCE(scratched, 0) FROM runners WHERE race_id=?", (rid,)
            )
        }
        act = sorted(k for k, v in run.items() if not v[2])
        winners = [k for k in act if run[k][0] == 1] or extra.get(rid, [])
        if not winners:
            continue
        c3, c15 = window(odds[rid], 2, 4), window(odds[rid], 15, 20)
        race = {"rid": rid, "date": date, "act": act, "w": [act.index(k) for k in winners],
                "q3": implied(c3, act), "q15": implied(c15, act), "agf": None, "pv": None, "q75": None,
                "close": [run[k][1] for k in act] if all(run[k][1] for k in act) else None}
        if race["q3"]:
            race["o3"] = [c3[1][k] for k in act]
            if all(c3[2].get(k, 0) > 0 for k in act):
                race["agf"] = norm([c3[2][k] for k in act])
        if race["q15"]:
            race["o15"] = [c15[1][k] for k in act]
        if rid in v10 and all(k in v10[rid]["p"] for k in act):
            race["pv"] = norm([v10[rid]["p"][k] for k in act])
            race["q75"] = implied(nearest(odds[rid], ts(v10[rid]["cut"])), act)
        out.append(race)
    return out


def tilt(base, top, bottom, b):
    lp = [math.log(max(p, 1e-9)) + b * (math.log(x) - math.log(y)) for p, x, y in zip(base, top, bottom)]
    mx = max(lp)
    return norm([math.exp(v - mx) for v in lp])


def test_tilt(races, base, top, bottom, label):
    table = [[ll(tilt(r[base], r[top], r[bottom], b), r["w"]) for b in PARAMS] for r in races]
    ref = [ll(r[base], r["w"]) for r in races]
    days = [r["date"] for r in races]
    cols = [avg([row[j] for row in table]) - avg(ref) for j in range(len(PARAMS))]
    best = min(range(len(PARAMS)), key=cols.__getitem__)
    print(f"\n## {label} ({len(races)} koşu, {len(set(days))} gün)")
    print(f"taban LL {avg(ref):.4f} | örnek-içi en iyi b={PARAMS[best]:.2f} ΔLL {cols[best]:+.4f} (iyimser)")
    result = {}
    for key, name, wf in (("lodo", "bir günü dışarıda bırak", False), ("wf", "ileri-yürüyen", True)):
        diff, dd, idx, chosen = out_of_sample(table, ref, days, range(len(PARAMS)), wf)
        by_race, by_day = bootstrap(diff, dd)
        top_base = sum(argmax(races[i][base]) in races[i]["w"] for i in idx)
        picks = [argmax(tilt(races[i][base], races[i][top], races[i][bottom], PARAMS[chosen[days[i]]])) for i in idx]
        top_new = sum(p in races[i]["w"] for p, i in zip(picks, idx))
        changed = sum(p != argmax(races[i][base]) for p, i in zip(picks, idx))
        bs = sorted(PARAMS[j] for j in chosen.values())
        print(f"{name}: {len(idx)} koşu ΔLL {avg(diff):+.4f} GA koşu [{by_race[0]:+.4f}, {by_race[1]:+.4f}] "
              f"gün [{by_day[0]:+.4f}, {by_day[1]:+.4f}] | b {bs[0]:.2f}…{bs[-1]:.2f} | "
              f"ilk tercih taban {top_base} yeni {top_new} (değişen {changed})")
        result[key] = (avg(diff), by_day)
    passed = result["lodo"][0] < 0 and result["lodo"][1][1] < 0 and result["wf"][0] < 0
    print("SONUÇ:", "GEÇTİ" if passed else "GEÇMEDİ (kanıt yok)")


def test_buckets(races, n=10000):
    buckets = [("sert düşen (<= -%30)", -9, -0.30), ("düşen (-%30..-%10)", -0.30, -0.10),
               ("yatay (±%10)", -0.10, 0.10), ("yükselen (>= +%10)", 0.10, 1e9)]
    print(f"\n## 4. At bazında oran değişimi T-15 -> T-3 ({len(races)} koşu)")
    for name, lo, hi in buckets:
        per_race = []  # (at, kazanan, beklenen, ödemeli at, dönüş)
        for r in races:
            idx = [i for i, (a, b) in enumerate(zip(r["o3"], r["o15"]))
                   if (a / b - 1 <= hi if lo == -9 else lo < a / b - 1 <= hi) ]
            wins = sum(1 / len(r["w"]) for i in idx if i in r["w"])
            paid = len(idx) if r["close"] else 0
            ret = sum(r["close"][i] / len(r["w"]) for i in idx if i in r["w"]) if r["close"] else 0
            per_race.append((len(idx), wins, sum(r["q3"][i] for i in idx), paid, ret))
        total = [sum(x[k] for x in per_race) for k in range(5)]
        rng = random.Random(0)
        edge, roi = [], []
        for _ in range(n):
            s = [per_race[rng.randrange(len(per_race))] for _ in per_race]
            h, w, e, p, g = (sum(x[k] for x in s) for k in range(5))
            edge.append((w - e) / h if h else 0)
            roi.append(g / p - 1 if p else 0)
        edge.sort(), roi.sort()
        a, b = int(0.025 * n), int(0.975 * n)
        print(f"{name:24s} at {total[0]:4d} | kazanan {total[1]:.0f} beklenen {total[2]:.1f} "
              f"(oran {total[1] / total[2]:.2f}) | fark/at {100 * (total[1] - total[2]) / total[0]:+.2f} puan "
              f"GA [{100 * edge[a]:+.2f}, {100 * edge[b]:+.2f}] | düz ROI {100 * (total[4] / total[3] - 1):+.1f}% "
              f"GA [{100 * roi[a]:+.0f}, {100 * roi[b]:+.0f}]")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--oran-dir", required=True, help="tjk-canli-oran 'veri' dalının açıldığı klasör")
    ap.add_argument("--main-db", default="data/ganyan.db")
    ap.add_argument("--state-db", default="data/forward_v5.db")
    ap.add_argument("--since", help="İlk yarış günü YYYY-MM-DD")
    ap.add_argument("--until", help="Son yarış günü YYYY-MM-DD")
    ap.add_argument("--sonuc", action="append", default=[], metavar="KOSU_ID=PROG")
    args = ap.parse_args(argv)
    extra = {}
    for item in args.sonuc:
        rid, pno = item.split("=")
        extra.setdefault(rid, []).append(int(pno))

    odds = load_odds(args.oran_dir)
    races = load(odds, ro(args.main_db), ro(args.state_db), args.until, extra, args.since)
    both = [r for r in races if r["q3"] and r["q15"]]
    print(f"oran kaydı olan koşu {len(odds)}, sonuçlu {len(races)}, T-3 ve T-15 tam {len(both)} "
          f"({both[0]['date']}…{both[-1]['date']})")

    print(f"\n## 1. Oran düzeyi (aynı koşular)")
    with_agf = [r for r in both if r["agf"]]
    for rs, keys in ((both, (("q15", "canlı ganyan T-15"), ("q3", "canlı ganyan T-3"))),
                     (with_agf, (("agf", "AGF T-3"), ("q15", "canlı ganyan T-15"), ("q3", "canlı ganyan T-3")))):
        print(f" {len(rs)} koşu:")
        for key, name in keys:
            print(f"   {name:20s} LL {avg([ll(r[key], r['w']) for r in rs]):.4f}  "
                  f"ilk tercih {sum(argmax(r[key]) in r['w'] for r in rs)}/{len(rs)}")

    test_tilt(both, "q3", "q3", "q15", "2. Oran hızı: q3·(q3/q15)^b, taban q3")

    late = [r for r in races if r["pv"] and r["q3"] and r["q75"]]
    test_tilt(late, "pv", "q3", "q75", "3. v10 sonrası geç para: v10·(q3/q7,5)^b, taban v10")
    print(f"aynı koşularda LL: v10 {avg([ll(r['pv'], r['w']) for r in late]):.4f}, "
          f"canlı T-3 {avg([ll(r['q3'], r['w']) for r in late]):.4f}")

    test_buckets(both)


if __name__ == "__main__":
    main()
