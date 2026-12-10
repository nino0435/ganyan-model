/**
 * Saf kupon dağıtım, çoklu strateji üretim ve sonuç hesaplama modülü (DOM/Firebase bağımsız).
 * Python ganyan/allocator.py::allocate_coupon_a ile aynı açgözlü log-olasılık/maliyet oranını uygular.
 */

function prod(arr) {
  let r = 1;
  for (const v of arr) r *= v;
  return r;
}

/**
 * Bir ayaktaki koşan atları stratejiye göre skorlar ve normalize eder.
 * runners: [{ n, name, p, agf, out }]
 * strategy: "model" | "agf" | "surpriz" | "sigorta"
 * avoidFirstSet: Set<number> (sigorta stratejisinde önceki kuponda tek bırakılan atları çeşitlendirmek için)
 */
export function scoreLegRunners(runners, strategy = "model", avoidFirstSet = null) {
  const active = (runners || []).filter((r) => !r.out);
  if (!active.length) return { items: [], fallbackAgf: false };

  const hasModel = active.some((r) => typeof r.p === "number" && r.p > 0);
  const hasAgf = active.some((r) => typeof r.agf === "number" && r.agf > 0);

  const rawP = active.map((r) => (typeof r.p === "number" && r.p > 0 ? r.p : 0));
  const sumP = rawP.reduce((a, b) => a + b, 0);
  const rawA = active.map((r) => (typeof r.agf === "number" && r.agf > 0 ? r.agf : 0));
  const sumA = rawA.reduce((a, b) => a + b, 0);

  const fallbackAgf = strategy !== "agf" && !hasModel;

  const items = active.map((r, idx) => {
    const pNorm = sumP > 0 ? rawP[idx] / sumP : sumA > 0 ? rawA[idx] / sumA : 1 / active.length;
    const aNorm = sumA > 0 ? rawA[idx] / sumA : 1 / active.length;
    let score = pNorm;
    if (strategy === "agf") {
      score = aNorm;
    } else if (strategy === "surpriz") {
      // Modelin AGF'den belirgin yüksek gördüğü (p/agf > 1) atları öne çeker
      const ratio = pNorm / Math.max(aNorm, 0.025);
      score = pNorm * Math.pow(Math.min(ratio, 4.0), 0.75);
    } else if (strategy === "sigorta") {
      // Önceki kuponda tek/favori bırakılan atın ağırlığını hafif kısıp 2.-4. seçenekleri öne taşır
      score = avoidFirstSet && avoidFirstSet.has(r.n) ? pNorm * 0.45 : pNorm;
    }
    return { n: r.n, name: r.name || "", p: pNorm, agf: aNorm, score };
  });

  items.sort((a, b) => b.score - a.score || a.n - b.n);
  return { items, fallbackAgf };
}

/**
 * Tek kupon için bütçe altında en yüksek log-kazanma/maliyet oranıyla at seçimi.
 * legsRunners: Array<Array<{ n, name, p, agf, out }>>
 * opts: { budgetTl, unitTl, strategy, minPerLeg, avoidSets, lockedLegs }
 * lockedLegs: Array<null | { horses: number[] }> (Banko veya Hepsi kilitli ayaklar sabit kalır, bütçe kalan ayaklara dağılır)
 */
export function allocateCoupon(legsRunners, {
  budgetTl = 200,
  unitTl = 1.25,
  strategy = "model",
  minPerLeg = null,
  avoidSets = null,
  lockedLegs = null,
} = {}) {
  const nLegs = legsRunners.length;
  if (!nLegs || budgetTl < unitTl - 1e-9) {
    return { selected: [], k: [], combos: 0, cost: 0, hitProb: 0, fallbackAgf: false };
  }

  let anyFallback = false;
  const scoredLegs = legsRunners.map((runners, j) => {
    const { items, fallbackAgf } = scoreLegRunners(runners, strategy, avoidSets ? avoidSets[j] : null);
    if (fallbackAgf) anyFallback = true;
    return items;
  });

  if (scoredLegs.some((l) => l.length === 0)) {
    return { selected: [], k: [], combos: 0, cost: 0, hitProb: 0, fallbackAgf: anyFallback };
  }

  // Kilitli ayakları (Banko / Hepsi / özel kilit) doğrula; koşmayan atları temizle
  const fixedSel = scoredLegs.map((leg, j) => {
    const lk = lockedLegs && lockedLegs[j];
    if (!lk || !Array.isArray(lk.horses) || !lk.horses.length) return null;
    const validSet = new Set(leg.map((it) => it.n));
    const cleaned = [...new Set(lk.horses.map(Number).filter((n) => validSet.has(n)))].sort((a, b) => a - b);
    return cleaned.length ? cleaned : null;
  });

  const k = scoredLegs.map((leg, j) => {
    if (fixedSel[j]) return fixedSel[j].length;
    const want = minPerLeg && minPerLeg[j] ? minPerLeg[j] : 1;
    return Math.min(Math.max(1, want), leg.length);
  });
  // Başlangıç k çarpımı bütçeyi aşıyorsa yalnız KİLİTSİZ ayakları 1'e çek
  if (unitTl * prod(k) > budgetTl + 1e-9) {
    for (let j = 0; j < nLegs; j++) {
      if (!fixedSel[j]) k[j] = 1;
    }
  }

  const S = scoredLegs.map((leg, j) => {
    if (fixedSel[j]) {
      const fSet = new Set(fixedSel[j]);
      return leg.filter((it) => fSet.has(it.n)).reduce((acc, it) => acc + it.score, 0);
    }
    return leg.slice(0, k[j]).reduce((acc, it) => acc + it.score, 0);
  });

  while (true) {
    const curCombos = prod(k);
    let bestJ = -1;
    let bestRatio = -1;

    for (let j = 0; j < nLegs; j++) {
      if (fixedSel[j]) continue; // kilitli ayaklar değiştirilmez
      const kj = k[j];
      if (kj >= scoredLegs[j].length) continue;
      const newCombos = (curCombos / kj) * (kj + 1);
      if (unitTl * newCombos > budgetTl + 1e-9) continue;
      const nextScore = scoredLegs[j][kj].score;
      if (nextScore <= 0) continue;
      const sj = Math.max(S[j], 1e-15);
      const gain = Math.log(sj + nextScore) - Math.log(sj);
      const costDelta = Math.log((kj + 1) / kj);
      const ratio = gain / costDelta;
      if (ratio > bestRatio + 1e-15) {
        bestRatio = ratio;
        bestJ = j;
      }
    }
    if (bestJ < 0) break;
    S[bestJ] += scoredLegs[bestJ][k[bestJ]].score;
    k[bestJ] += 1;
  }

  const selected = scoredLegs.map((leg, j) => (fixedSel[j] ? fixedSel[j].slice() : leg.slice(0, k[j]).map((it) => it.n)));
  const combos = prod(k);
  const cost = Math.round(unitTl * combos * 100) / 100;
  // Gerçek model olasılıklarıyla beklenen tutturma ihtimali
  let hitProb = 1.0;
  for (let j = 0; j < nLegs; j++) {
    const sSet = new Set(selected[j]);
    const legP = scoredLegs[j].filter((it) => sSet.has(it.n)).reduce((acc, it) => acc + it.p, 0);
    hitProb *= Math.min(Math.max(legP, 0), 1);
  }
  return { selected, k, combos, cost, hitProb, fallbackAgf: anyFallback };
}

/**
 * Bir kupon için seçilen atların gerçek model tutma ihtimalini hesaplar (elle düzenleme sonrası canlı güncelleme).
 */
export function computeHitProb(legsRunners, selectedLegs, isPlace7 = false) {
  if (!legsRunners.length || legsRunners.length !== selectedLegs.length) return null;
  let prob = 1.0;
  let hasAny = false;
  for (let j = 0; j < legsRunners.length; j++) {
    const active = (legsRunners[j] || []).filter((r) => !r.out);
    if (!active.length) return null;
    const sumP = active.reduce((a, r) => a + (r.p > 0 ? r.p : 0), 0);
    const sumA = active.reduce((a, r) => a + (r.agf > 0 ? r.agf : 0), 0);
    if (sumP > 0 || sumA > 0) hasAny = true;
    const pMap = new Map();
    for (const r of active) {
      const val = sumP > 0 ? (r.p > 0 ? r.p : 0) / sumP : sumA > 0 ? (r.agf > 0 ? r.agf : 0) / sumA : 1 / active.length;
      pMap.set(r.n, val);
    }
    const sel = selectedLegs[j] || [];
    if (!sel.length) return 0;
    let legProb = 0;
    if (isPlace7) {
      // 7'li plase: seçilenlerden en az birinin ilk 2'ye girme yaklaşık ihtimali (Harville)
      const pSel = sel.reduce((a, n) => a + (pMap.get(n) || 0), 0);
      const pOut = Math.max(0, 1 - pSel);
      // 1 - P(1. dışarıda VE 2. dışarıda)
      legProb = 1 - pOut * (pOut > 1e-6 ? Math.max(0, pOut - 0.12) / Math.max(1 - 0.12, 1e-6) : 0);
    } else {
      legProb = sel.reduce((a, n) => a + (pMap.get(n) || 0), 0);
    }
    prob *= Math.min(Math.max(legProb, 0), 1);
  }
  return hasAny ? prob : null;
}

/**
 * 1, 2 veya 3 farklı kupon (ya da 200/300/500 paket) üretir.
 */
export function generateCouponPlan(legsRunners, {
  mode = "single",   // "single" | "multi2" | "multi3" | "tiers"
  budgetTl = 200,
  unitTl = 1.25,
  strategy = "model",
  lockedLegs = null,
} = {}) {
  if (mode === "tiers") {
    return [200, 300, 500].map((b) => {
      const c = allocateCoupon(legsRunners, { budgetTl: b, unitTl, strategy, lockedLegs });
      return { ...c, targetBudget: b, strategy, label: `${b} TL (${strategyLabel(strategy)})` };
    });
  }
  if (mode === "multi2") {
    const b1 = Math.max(unitTl, Math.round(budgetTl * 0.6));
    const b2 = Math.max(unitTl, Math.round(budgetTl - b1));
    const c1 = allocateCoupon(legsRunners, { budgetTl: b1, unitTl, strategy: "model", lockedLegs });
    // 2. kupon: 1. kuponda tek kalan (kilitli olmayan) ayakları sigortalar + sürpriz ağırlıkla ayrışır
    const avoid = c1.selected.map((s, j) => ((lockedLegs && lockedLegs[j]) || s.length !== 1 ? new Set() : new Set(s)));
    const min2 = c1.selected.map((s, j) => ((lockedLegs && lockedLegs[j]) || s.length !== 1 ? 1 : 2));
    const c2 = allocateCoupon(legsRunners, {
      budgetTl: b2, unitTl, strategy: "sigorta", minPerLeg: min2, avoidSets: avoid, lockedLegs,
    });
    return [
      { ...c1, targetBudget: b1, strategy: "model", label: `Ana Kupon (${b1} TL)` },
      { ...c2, targetBudget: b2, strategy: "sigorta", label: `Sigorta Kuponu (${b2} TL)` },
    ];
  }
  if (mode === "multi3") {
    const b1 = Math.max(unitTl, Math.round(budgetTl * 0.45));
    const b2 = Math.max(unitTl, Math.round(budgetTl * 0.30));
    const b3 = Math.max(unitTl, Math.round(budgetTl - b1 - b2));
    const c1 = allocateCoupon(legsRunners, { budgetTl: b1, unitTl, strategy: "model", lockedLegs });
    const avoid = c1.selected.map((s, j) => ((lockedLegs && lockedLegs[j]) || s.length !== 1 ? new Set() : new Set(s)));
    const min2 = c1.selected.map((s, j) => ((lockedLegs && lockedLegs[j]) || s.length !== 1 ? 1 : 2));
    const c2 = allocateCoupon(legsRunners, {
      budgetTl: b2, unitTl, strategy: "sigorta", minPerLeg: min2, avoidSets: avoid, lockedLegs,
    });
    const c3 = allocateCoupon(legsRunners, { budgetTl: b3, unitTl, strategy: "surpriz", lockedLegs });
    return [
      { ...c1, targetBudget: b1, strategy: "model", label: `Ana Kupon (${b1} TL)` },
      { ...c2, targetBudget: b2, strategy: "sigorta", label: `Sigorta Kuponu (${b2} TL)` },
      { ...c3, targetBudget: b3, strategy: "surpriz", label: `Sürpriz / Değer (${b3} TL)` },
    ];
  }
  const c = allocateCoupon(legsRunners, { budgetTl, unitTl, strategy, lockedLegs });
  return [{ ...c, targetBudget: budgetTl, strategy, label: `${Math.round(budgetTl)} TL (${strategyLabel(strategy)})` }];
}

export function strategyLabel(s) {
  return ({
    model: "KENTER Modeli",
    agf: "Halk (AGF)",
    surpriz: "Sürpriz / Değer",
    sigorta: "Sigorta",
    manual: "Elle",
  })[s] || s;
}

function parseComboSets(str) {
  return String(str).split("/").map((part) => new Set(part.split(",").map((x) => parseInt(x.trim(), 10)).filter((n) => !Number.isNaN(n))));
}

function permute3(arr) {
  const [a, b, c] = arr;
  return [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]];
}

/**
 * Kayıtlı kullanıcı kuponunu gün sonuçlarına (days/{date}) göre değerlendirir.
 * coupon: { date, kind, city, bet_name, first_post, race_ids, legs: [{race_id, no, horses}], combos, unit_tl, cost_tl, created_at_ms }
 * dayRes: { date, races: {rid: {status, finish, scratched, ganyan}}, altili: [...], bets: {rid: {betName: [[combo, pay]]}} }
 */
export function evaluateSavedCoupon(coupon, dayRes) {
  const legs = coupon.legs || [];
  const rids = coupon.race_ids || legs.map((l) => l.race_id);
  const late = isSavedLate(coupon);

  if (!dayRes || !dayRes.races) {
    return { hits: legs.map(() => null), status: "pending", payout: null, net: null, late };
  }

  const topN = coupon.kind === "p7" ? 2 : 1;
  const hits = legs.map((leg, idx) => {
    const rid = leg.race_id || rids[idx];
    const r = dayRes.races[rid];
    if (!r || r.status !== "result" || !r.finish || !r.finish.length) return null;
    const winners = new Set(r.finish.slice(0, topN));
    return (leg.horses || []).some((h) => winners.has(h));
  });

  // Tekil bahisler (GANYAN, PLASE, İKİLİ, SIRALI İKİLİ, ÜÇLÜ BAHİS, SIRALI ÜÇLÜ, ÇİFTE)
  if (coupon.kind === "single") {
    const betName = coupon.bet_name;
    const stake = Number(coupon.cost_tl || 0);

    // ÇİFTE: art arda iki koşu (legs[0], legs[1]), ödeme 2. koşunun bets tablosunda "* ÇİFTE" satırında
    if (betName === "ÇİFTE" && rids.length >= 2 && legs.length >= 2) {
      const r1 = dayRes.races[rids[0]];
      const r2 = dayRes.races[rids[1]];
      if (!r1 || !r2) return { hits, status: "pending", payout: null, net: null, late };
      if (r1.status === "cancelled" || r2.status === "cancelled") {
        return { hits, status: "void", payout: null, net: null, late };
      }
      if (r1.status !== "result" || !r1.finish?.length || r2.status !== "result" || !r2.finish?.length) {
        return { hits, status: "pending", payout: null, net: null, late };
      }
      const sel1 = (legs[0]?.horses || []).map(Number);
      const sel2 = (legs[1]?.horses || []).map(Number);
      const r2Bets = (dayRes.bets || {})[rids[1]] || {};
      const cifteRows = Object.entries(r2Bets)
        .filter(([k]) => k.endsWith("ÇİFTE"))
        .flatMap(([, rows]) => rows || []);
      if (!cifteRows.length) {
        return { hits, status: "void", payout: null, net: null, late };
      }
      let gotUnit = 0;
      for (const [cStr, pay] of cifteRows) {
        const sets = parseComboSets(cStr);
        if (sets.length === 2 && sel1.some((h) => sets[0].has(h)) && sel2.some((h) => sets[1].has(h))) {
          gotUnit += pay;
        }
      }
      const combosCount = Math.max(1, sel1.length * sel2.length);
      const hit = gotUnit > 0;
      const payout = hit ? round2((stake / combosCount) * gotUnit) : 0;
      return { hits, status: hit ? "win" : "lose", payout, net: round2(payout - stake), late };
    }

    const rid = rids[0];
    const r = dayRes.races[rid];
    if (!r) return { hits: [null], status: "pending", payout: null, net: null, late };
    if (r.status === "cancelled") return { hits: [null], status: "void", payout: null, net: null, late };
    if (r.status !== "result" || !r.finish || !r.finish.length) {
      return { hits: [null], status: "pending", payout: null, net: null, late };
    }
    const sel = (legs[0]?.horses || []).map(Number);
    if (betName === "GANYAN") {
      const scr = new Set(r.scratched || []);
      if (sel.length === 1 && scr.has(sel[0])) {
        return { hits: [null], status: "void", payout: null, net: null, late };
      }
      const winHorse = r.finish[0];
      const hit = sel.includes(winHorse);
      const odds = Number((r.ganyan || {})[String(winHorse)] || 0);
      const perHorse = sel.length ? stake / sel.length : 0;
      const payout = hit ? round2(perHorse * odds) : 0;
      return { hits: [hit], status: hit ? "win" : "lose", payout, net: round2(payout - stake), late };
    }
    const lookupKey = betName === "SIRALI ÜÇLÜ" ? "ÜÇLÜ BAHİS" : betName;
    const rows = ((dayRes.bets || {})[rid] || {})[lookupKey] || [];
    if (!rows.length) {
      return { hits: [null], status: "void", payout: null, net: null, late };
    }
    let gotUnit = 0;
    let combosCount = 1;
    let unitDiv = 1;
    if (betName === "PLASE") {
      combosCount = Math.max(1, sel.length);
      for (const h of sel) {
        for (const [cStr, pay] of rows) {
          const sets = parseComboSets(cStr);
          if (sets.length === 1 && sets[0].has(h)) gotUnit += pay;
        }
      }
    } else if (betName === "İKİLİ" && sel.length >= 2) {
      const pair = [sel[0], sel[1]].sort((a, b) => a - b);
      for (const [cStr, pay] of rows) {
        const sets = parseComboSets(cStr);
        if (sets.length === 2 && ((sets[0].has(pair[0]) && sets[1].has(pair[1])) || (sets[0].has(pair[1]) && sets[1].has(pair[0])))) {
          gotUnit += pay;
        }
      }
    } else if (betName === "SIRALI İKİLİ" && sel.length >= 2) {
      for (const [cStr, pay] of rows) {
        const sets = parseComboSets(cStr);
        if (sets.length === 2 && sets[0].has(sel[0]) && sets[1].has(sel[1])) gotUnit += pay;
      }
    } else if (betName === "SIRALI ÜÇLÜ" && sel.length >= 3) {
      combosCount = 1;
      unitDiv = 2.0;
      for (const [cStr, pay] of rows) {
        const sets = parseComboSets(cStr);
        if (sets.length === 3 && sets[0].has(sel[0]) && sets[1].has(sel[1]) && sets[2].has(sel[2])) {
          gotUnit += pay;
        }
      }
    } else if (betName === "ÜÇLÜ BAHİS" && sel.length >= 3) {
      combosCount = 6;
      unitDiv = 2.0;
      for (const order of permute3(sel)) {
        for (const [cStr, pay] of rows) {
          const sets = parseComboSets(cStr);
          if (sets.length === 3 && sets[0].has(order[0]) && sets[1].has(order[1]) && sets[2].has(order[2])) {
            gotUnit += pay;
          }
        }
      }
    }
    const hit = gotUnit > 0;
    const payout = hit ? round2((stake / combosCount) * (gotUnit / unitDiv)) : 0;
    return { hits: [hit], status: hit ? "win" : "lose", payout, net: round2(payout - stake), late };
  }

  // Çok ayaklı kuponlar (Altılı + 3'lü/4'lü/5'li/7'li Ganyan, 7'li Plase)
  const lastRid = rids[rids.length - 1];
  const lastRace = dayRes.races[lastRid];
  if (lastRace && lastRace.status === "cancelled") {
    return { hits, status: "void", payout: null, net: null, late };
  }

  const anyMiss = hits.some((h) => h === false);
  const allDecided = hits.length > 0 && hits.every((h) => h !== null);

  if (coupon.kind === "altili") {
    const startNo = legs[0]?.no;
    const alt = (dayRes.altili || []).find((a) => a.city === coupon.city && a.start === startNo);
    if (alt && Array.isArray(alt.legs) && alt.legs.length === 6) {
      const win = alt.legs.every((winArr, i) => {
        const wSet = new Set(winArr);
        return (legs[i]?.horses || []).some((h) => wSet.has(h));
      });
      const misli = Math.max(1, round2(Number(coupon.unit_tl || 1.25) / 1.25));
      const pay = win ? round2(Number(alt.payout || 0) * misli) : 0;
      const stake = Number(coupon.cost_tl || 0);
      return { hits, status: win ? "win" : "lose", payout: pay, net: round2(pay - stake), late };
    }
    if (anyMiss && allDecided) {
      const stake = Number(coupon.cost_tl || 0);
      return { hits, status: "lose", payout: 0, net: round2(-stake), late };
    }
    return { hits, status: "pending", payout: null, net: null, late };
  }

  // g3 / g4 / g5 / g7 / p7 — ödeme son ayağın bets tablosunda
  if (!allDecided) {
    return { hits, status: "pending", payout: null, net: null, late };
  }
  const rows = ((dayRes.bets || {})[lastRid] || {})[coupon.bet_name] || [];
  const stake = Number(coupon.cost_tl || 0);
  if (!rows.length) {
    if (anyMiss) return { hits, status: "lose", payout: 0, net: round2(-stake), late };
    return { hits, status: "pending", payout: null, net: null, late };
  }
  let got = 0;
  for (const [cStr, pay] of rows) {
    const sets = parseComboSets(cStr);
    if (sets.length === legs.length && sets.every((wSet, i) => (legs[i]?.horses || []).some((h) => wSet.has(h)))) {
      got += pay;
    }
  }
  const win = got > 0;
  const misli = Math.max(1, round2(Number(coupon.unit_tl || 1.0)));
  const payout = win ? round2(got * misli) : 0;
  return { hits, status: win ? "win" : "lose", payout, net: round2(payout - stake), late };
}

/**
 * Bir koşu veya çok ayaklı oyunun gişesinin kapanıp kapanmadığını (başlangıç saati geçti mi) kontrol eder.
 */
export function isCouponClosed(dateStr, postTime, nowMs = Date.now()) {
  if (!dateStr || !postTime) return false;
  const postMs = Date.parse(`${dateStr}T${postTime}:00+03:00`);
  if (Number.isNaN(postMs)) return false;
  return nowMs >= postMs;
}

export function isSavedLate(coupon) {
  if (!coupon.first_post || !coupon.date || !coupon.created_at_ms) return false;
  const postMs = Date.parse(`${coupon.date}T${coupon.first_post}:00+03:00`);
  if (Number.isNaN(postMs)) return false;
  return coupon.created_at_ms > postMs;
}

export function buildPersonalKarne(coupons, dayResultsByDate) {
  const total = { n: 0, hit: 0, wait: 0, lateCount: 0, stake: 0, ret: 0, net: 0 };
  const byDay = new Map();
  for (const c of coupons) {
    const ev = evaluateSavedCoupon(c, dayResultsByDate[c.date]);
    const day = byDay.get(c.date) || { date: c.date, n: 0, hit: 0, wait: 0, stake: 0, ret: 0, net: 0 };
    byDay.set(c.date, day);
    if (ev.late) {
      total.lateCount += 1;
      continue;
    }
    if (ev.status === "void") continue;
    if (ev.status === "pending") {
      total.wait += 1;
      day.wait += 1;
      continue;
    }
    const stake = Number(c.cost_tl || 0);
    const ret = Number(ev.payout || 0);
    total.n += 1;
    day.n += 1;
    if (ev.status === "win") {
      total.hit += 1;
      day.hit += 1;
    }
    total.stake = round2(total.stake + stake);
    total.ret = round2(total.ret + ret);
    total.net = round2(total.ret - total.stake);
    day.stake = round2(day.stake + stake);
    day.ret = round2(day.ret + ret);
    day.net = round2(day.ret - day.stake);
  }
  const days = [...byDay.values()].sort((a, b) => b.date.localeCompare(a.date));
  return { total, days };
}

function couponTypeLabel(coupon) {
  const kind = String(coupon?.kind || "").toLowerCase();
  const raw = String(coupon?.bet_name || "").trim();
  if (kind === "altili" || raw.toUpperCase().includes("ALTILI")) return "ALTILI";
  if (raw) {
    // "1. 3'LÜ GANYAN" -> "3'LÜ GANYAN", "1. ÇİFTE" -> "ÇİFTE" gibi tekilleştir
    return raw.replace(/^\d+\.\s*/, "").toUpperCase();
  }
  const map = {
    g3: "3'LÜ GANYAN",
    g4: "4'LÜ GANYAN",
    g5: "5'Lİ GANYAN",
    g7: "7'Lİ GANYAN",
    p7: "7'Lİ PLASE",
    single: "TEKİL",
  };
  return map[kind] || "DİĞER";
}

function subtractDaysStr(dateStr, daysBack) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - daysBack);
  return dt.toISOString().slice(0, 10);
}

/**
 * Tüm üyelerin kuponlarını tek bir admin Global Karnesi halinde toplar.
 * members: Array<{ uid, name, email, role, active, wallet_granted_tl, wallet_unlimited, limits }>
 * couponsByUid: Record<string, Array<Coupon>>
 * opts: { period: "all" | "7d" | "30d", minCoupons: number, nowMs: number }
 */
export function buildGlobalKarne(members, couponsByUid, dayResultsByDate, {
  period = "all",
  minCoupons = 0,
  nowMs = Date.now(),
} = {}) {
  const todayStr = istanbulDateStr(nowMs);
  const minDateStr =
    period === "7d" ? subtractDaysStr(todayStr, 6)
    : period === "30d" ? subtractDaysStr(todayStr, 29)
    : null;
  const minN = Math.max(0, Number(minCoupons) || 0);

  const summary = {
    totalMembers: (members || []).length,
    activePlayers: 0,
    settledPlayers: 0,
    winners: 0,
    losers: 0,
    n: 0,
    hit: 0,
    wait: 0,
    lateCount: 0,
    stake: 0,
    ret: 0,
    net: 0,
    hitRate: null,
    roi: null,
  };

  const rows = [];

  for (const m of members || []) {
    const allCoupons = (couponsByUid && couponsByUid[m.uid]) || [];
    const filtered = minDateStr
      ? allCoupons.filter((c) => {
          const cDay = c.date || (c.created_at_ms ? istanbulDateStr(c.created_at_ms) : "");
          return cDay && cDay >= minDateStr;
        })
      : allCoupons;

    const pk = buildPersonalKarne(filtered, dayResultsByDate || {});
    const wallet = computeWalletStatus(m, allCoupons, dayResultsByDate || {}, nowMs);

    const byTypeMap = new Map();
    let lastDate = "";
    for (const c of filtered) {
      if (c.date && c.date > lastDate) lastDate = c.date;
      const ev = evaluateSavedCoupon(c, (dayResultsByDate || {})[c.date]);
      if (ev.late || ev.status === "void" || ev.status === "pending") continue;
      const lbl = couponTypeLabel(c);
      const cur = byTypeMap.get(lbl) || { type: lbl, n: 0, hit: 0, stake: 0, ret: 0, net: 0 };
      const stake = Number(c.cost_tl || 0);
      const ret = Number(ev.payout || 0);
      cur.n += 1;
      if (ev.status === "win") cur.hit += 1;
      cur.stake = round2(cur.stake + stake);
      cur.ret = round2(cur.ret + ret);
      cur.net = round2(cur.ret - cur.stake);
      byTypeMap.set(lbl, cur);
    }

    const byType = [...byTypeMap.values()].sort((a, b) => b.n - a.n || b.net - a.net);
    const t = pk.total;
    const hitRate = t.n > 0 ? round2((100 * t.hit) / t.n) : null;
    const roi = t.stake > 0 ? round2((100 * t.net) / t.stake) : null;

    if (t.n > 0 || t.wait > 0) summary.activePlayers += 1;
    if (t.n > 0) summary.settledPlayers += 1;
    summary.n += t.n;
    summary.hit += t.hit;
    summary.wait += t.wait;
    summary.lateCount += t.lateCount;
    summary.stake = round2(summary.stake + t.stake);
    summary.ret = round2(summary.ret + t.ret);
    summary.net = round2(summary.ret - summary.stake);

    if (t.n >= Math.max(1, minN)) {
      if (t.net > 0) summary.winners += 1;
      else if (t.net < 0) summary.losers += 1;
    }

    rows.push({
      uid: m.uid,
      member: m,
      n: t.n,
      hit: t.hit,
      wait: t.wait,
      lateCount: t.lateCount,
      stake: t.stake,
      ret: t.ret,
      net: t.net,
      hitRate,
      roi,
      lastDate,
      wallet,
      byType,
      coupons: filtered,
      days: pk.days,
    });
  }

  summary.hitRate = summary.n > 0 ? round2((100 * summary.hit) / summary.n) : null;
  summary.roi = summary.stake > 0 ? round2((100 * summary.net) / summary.stake) : null;

  const eligible = rows.filter((r) => r.n >= Math.max(1, minN));
  const topWinners = eligible
    .filter((r) => r.net > 0)
    .sort((a, b) => b.net - a.net || (b.roi ?? -9999) - (a.roi ?? -9999) || b.n - a.n)
    .slice(0, 3);
  const topLosers = eligible
    .filter((r) => r.net < 0)
    .sort((a, b) => a.net - b.net || (a.roi ?? 9999) - (b.roi ?? 9999) || b.n - a.n)
    .slice(0, 3);

  const visibleRows = minN > 0 ? rows.filter((r) => r.n >= minN) : rows;

  return {
    period,
    minCoupons: minN,
    summary,
    rows,
    visibleRows,
    topWinners,
    topLosers,
  };
}

/**
 * Global karne satırlarını istenen kritere göre sıralar (sonuçlanan kuponu olmayanlar her zaman sonda).
 * sortKey: "net_desc" | "net_asc" | "roi_desc" | "roi_asc" | "hit_desc" | "n_desc"
 */
export function sortGlobalKarneRows(rows, sortKey = "net_desc") {
  const arr = [...(rows || [])];
  arr.sort((a, b) => {
    const aHas = a.n > 0 ? 1 : 0;
    const bHas = b.n > 0 ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (!aHas && !bHas) {
      return (b.wait - a.wait) || String(a.member?.name || a.member?.email || "").localeCompare(String(b.member?.name || b.member?.email || ""), "tr");
    }
    if (sortKey === "net_asc") {
      return (a.net - b.net) || ((a.roi ?? 9999) - (b.roi ?? 9999)) || (b.n - a.n);
    }
    if (sortKey === "roi_desc") {
      return ((b.roi ?? -9999) - (a.roi ?? -9999)) || (b.net - a.net) || (b.n - a.n);
    }
    if (sortKey === "roi_asc") {
      return ((a.roi ?? 9999) - (b.roi ?? 9999)) || (a.net - b.net) || (b.n - a.n);
    }
    if (sortKey === "hit_desc") {
      return ((b.hitRate ?? -1) - (a.hitRate ?? -1)) || (b.n - a.n) || (b.net - a.net);
    }
    if (sortKey === "n_desc") {
      return (b.n - a.n) || (b.net - a.net);
    }
    // default: net_desc
    return (b.net - a.net) || ((b.roi ?? -9999) - (a.roi ?? -9999)) || (b.n - a.n);
  });
  return arr;
}

function istanbulDateStr(ms) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date(ms));
}

function isoWeekMondayStr(dateStr) {
  // dateStr: YYYY-MM-DD -> haftanın Pazartesi günü (YYYY-MM-DD)
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = (dt.getUTCDay() + 6) % 7; // Pzt=0 ... Paz=6
  dt.setUTCDate(dt.getUTCDate() - dow);
  return dt.toISOString().slice(0, 10);
}

/**
 * Üyenin sanal kasa bakiyesini ve günlük / haftalık / aylık / yıllık harcama durumunu hesaplar.
 * Bekleyen kuponlar anında bakiyeden ve dönem limitinden düşülür; iptal/void kuponlar iade sayılır;
 * sonuçlanan tutmuş kuponların resmî ikramiyesi bakiyeye eklenir.
 */
export function computeWalletStatus(member, coupons, dayResultsByDate, nowMs = Date.now()) {
  const unlimited = Boolean(member?.wallet_unlimited);
  const granted = Number(member?.wallet_granted_tl ?? 0);
  const rawLim = member?.limits || {};
  const normLim = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
  const limits = {
    daily: normLim(rawLim.daily),
    weekly: normLim(rawLim.weekly),
    monthly: normLim(rawLim.monthly),
    yearly: normLim(rawLim.yearly),
  };

  const todayStr = istanbulDateStr(nowMs);
  const weekStartStr = isoWeekMondayStr(todayStr);
  const monthPrefix = todayStr.slice(0, 7);
  const yearPrefix = todayStr.slice(0, 4);

  let spentAll = 0;
  let pendingStake = 0;
  let returnedAll = 0;
  const spent = { daily: 0, weekly: 0, monthly: 0, yearly: 0 };

  for (const c of coupons || []) {
    const ev = evaluateSavedCoupon(c, (dayResultsByDate || {})[c.date]);
    if (ev.status === "void" || ev.late) continue;
    const cost = Math.max(0, Number(c.cost_tl || 0));
    spentAll += cost;
    if (ev.status === "pending") pendingStake += cost;
    if (ev.status === "win") returnedAll += Math.max(0, Number(ev.payout || 0));

    // Harcama döneminin tarihi: kuponun kaydedildiği İstanbul günü (yoksa kupon tarihi)
    const txDay = c.created_at_ms ? istanbulDateStr(c.created_at_ms) : String(c.date || "");
    if (txDay === todayStr) spent.daily += cost;
    if (txDay >= weekStartStr && txDay <= todayStr) spent.weekly += cost;
    if (txDay.startsWith(monthPrefix)) spent.monthly += cost;
    if (txDay.startsWith(yearPrefix)) spent.yearly += cost;
  }

  spentAll = round2(spentAll);
  pendingStake = round2(pendingStake);
  returnedAll = round2(returnedAll);
  for (const k of Object.keys(spent)) spent[k] = round2(spent[k]);

  const balance = unlimited ? null : round2(granted - spentAll + returnedAll);
  const remaining = {
    daily: limits.daily == null ? null : round2(Math.max(0, limits.daily - spent.daily)),
    weekly: limits.weekly == null ? null : round2(Math.max(0, limits.weekly - spent.weekly)),
    monthly: limits.monthly == null ? null : round2(Math.max(0, limits.monthly - spent.monthly)),
    yearly: limits.yearly == null ? null : round2(Math.max(0, limits.yearly - spent.yearly)),
  };

  return { unlimited, granted, spentAll, pendingStake, returnedAll, balance, limits, spent, remaining, todayStr };
}

const PERIOD_TR = {
  daily: "Günlük",
  weekly: "Haftalık",
  monthly: "Aylık",
  yearly: "Yıllık",
};

/**
 * Yeni bir kuponun (costTl) üyenin mevcut bakiyesi ve dönem limitlerine uyup uymadığını kontrol eder.
 */
export function checkCouponAffordability(wallet, costTl) {
  const cost = Number(costTl || 0);
  if (!Number.isFinite(cost) || cost <= 0) {
    return { ok: false, reason: "Kupon tutarı geçersiz." };
  }
  if (!wallet) return { ok: true, reason: "" };
  if (!wallet.unlimited && cost > wallet.balance + 1e-6) {
    return {
      ok: false,
      reason: `Yetersiz kasa bakiyesi (kalan ${wallet.balance.toFixed(2)} TL, kupon ${cost.toFixed(2)} TL).`,
    };
  }
  for (const k of ["daily", "weekly", "monthly", "yearly"]) {
    const lim = wallet.limits?.[k];
    if (lim != null && wallet.spent[k] + cost > lim + 1e-6) {
      const rem = wallet.remaining[k];
      return {
        ok: false,
        reason: `${PERIOD_TR[k]} harcama limitiniz aşılıyor (kalan ${rem.toFixed(2)} / ${lim.toFixed(2)} TL).`,
      };
    }
  }
  return { ok: true, reason: "" };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Tek bir at için değer (model / AGF ayrışması) kontrolü.
 * Kural (docs/KUMARBAZ_BULGULAR.md): p_model >= %8 ve p_model / agf_payı >= 1.5.
 * Koşmayan (out) veya eksik verili atlarda null döner.
 */
export function runnerValueInfo(runner, raceRunners = null) {
  if (!runner || runner.out) return null;
  const p = Number(runner.p);
  const rawAgf = Number(runner.agf);
  if (!Number.isFinite(p) || p < 0.08 || !Number.isFinite(rawAgf) || rawAgf <= 0) {
    return null;
  }
  let agfShare = rawAgf / 100;
  if (Array.isArray(raceRunners) && raceRunners.length) {
    const sum = raceRunners.reduce((acc, h) => {
      if (!h || h.out) return acc;
      const v = Number(h.agf);
      return Number.isFinite(v) && v > 0 ? acc + v : acc;
    }, 0);
    if (sum > 0) agfShare = rawAgf / sum;
  }
  const denom = Math.max(agfShare, 0.003);
  const ratio = p / denom;
  if (ratio < 1.5) return null;
  return {
    p,
    agfShare,
    agfPct: round2(agfShare * 100),
    ratio: Math.round(ratio * 10) / 10,
  };
}

/**
 * Günün koşularından değer fırsatı (Değerci / Dengeli Derya) çıkaran atları toplar.
 * Canlı tahmin gelmişse confirmed=true (CANLI), henüz gelmemişse confirmed=false (SABAH).
 */
export function collectValueOpportunities(races) {
  const out = [];
  for (const r of races || []) {
    const runners = r?.runners || [];
    const hits = [];
    for (const h of runners) {
      const val = runnerValueInfo(h, runners);
      if (val) hits.push({ runner: h, value: val });
    }
    if (!hits.length) continue;
    hits.sort((a, b) => b.value.ratio - a.value.ratio || b.value.p - a.value.p);
    const confirmed = Boolean((r.live || []).length > 0);
    out.push({
      race: r,
      runner: hits[0].runner,
      value: hits[0].value,
      allHits: hits,
      confirmed,
    });
  }
  out.sort((a, b) => {
    if (a.confirmed !== b.confirmed) return a.confirmed ? -1 : 1;
    return b.value.ratio - a.value.ratio || String(a.race.post || "").localeCompare(String(b.race.post || ""));
  });
  return out;
}
