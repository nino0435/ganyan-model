import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  allocateCoupon,
  buildGlobalKarne,
  buildPersonalKarne,
  checkCouponAffordability,
  collectValueOpportunities,
  computeHitProb,
  computeWalletStatus,
  evaluateSavedCoupon,
  generateCouponPlan,
  isCouponClosed,
  runnerValueInfo,
  sortGlobalKarneRows,
} from "../site/coupon_math.js";

function sampleLegs() {
  return [
    [{ n: 1, p: 0.45, agf: 40, out: false }, { n: 2, p: 0.25, agf: 30, out: false }, { n: 3, p: 0.20, agf: 15, out: false }, { n: 4, p: 0.10, agf: 15, out: false }],
    [{ n: 1, p: 0.55, agf: 50, out: false }, { n: 2, p: 0.20, agf: 25, out: false }, { n: 3, p: 0.15, agf: 15, out: false }, { n: 4, p: 0.10, agf: 10, out: false }],
    [{ n: 1, p: 0.30, agf: 20, out: false }, { n: 2, p: 0.28, agf: 35, out: false }, { n: 3, p: 0.22, agf: 25, out: false }, { n: 4, p: 0.20, agf: 20, out: false }],
    [{ n: 1, p: 0.60, agf: 55, out: false }, { n: 2, p: 0.20, agf: 25, out: false }, { n: 3, p: 0.20, agf: 20, out: false }],
    [{ n: 1, p: 0.35, agf: 35, out: false }, { n: 2, p: 0.30, agf: 20, out: false }, { n: 3, p: 0.20, agf: 25, out: false }, { n: 4, p: 0.15, agf: 20, out: false }],
    [{ n: 1, p: 0.40, agf: 40, out: false }, { n: 2, p: 0.30, agf: 30, out: false }, { n: 3, p: 0.20, agf: 15, out: false }, { n: 4, p: 0.10, agf: 15, out: false }],
  ];
}

test("allocateCoupon stays under budget and increases hitProb with larger budget", () => {
  const legs = sampleLegs();
  const c200 = allocateCoupon(legs, { budgetTl: 200, unitTl: 1.25, strategy: "model" });
  const c500 = allocateCoupon(legs, { budgetTl: 500, unitTl: 1.25, strategy: "model" });
  assert.ok(c200.cost > 0 && c200.cost <= 200);
  assert.ok(c500.cost > c200.cost && c500.cost <= 500);
  assert.ok(c500.hitProb > c200.hitProb);
  assert.equal(c200.selected.length, 6);
  assert.ok(Math.abs(computeHitProb(legs, c200.selected) - c200.hitProb) < 1e-9);
});

test("generateCouponPlan supports tiers (200/300/500) and multi2/multi3 diversification", () => {
  const legs = sampleLegs();
  const tiers = generateCouponPlan(legs, { mode: "tiers", unitTl: 1.25, strategy: "model" });
  assert.equal(tiers.length, 3);
  assert.deepEqual(tiers.map((t) => t.targetBudget), [200, 300, 500]);
  assert.ok(tiers[0].cost <= 200 && tiers[1].cost <= 300 && tiers[2].cost <= 500);

  const m2 = generateCouponPlan(legs, { mode: "multi2", budgetTl: 300, unitTl: 1.25 });
  assert.equal(m2.length, 2);
  assert.equal(m2[0].strategy, "model");
  assert.equal(m2[1].strategy, "sigorta");
  assert.ok(m2[0].cost + m2[1].cost <= 300.01);

  const m3 = generateCouponPlan(legs, { mode: "multi3", budgetTl: 500, unitTl: 1.25 });
  assert.equal(m3.length, 3);
  assert.equal(m3[2].strategy, "surpriz");
});

test("evaluateSavedCoupon and buildPersonalKarne settle altili, multi, and single bets accurately", () => {
  const dayRes = {
    date: "2026-12-07",
    races: {
      "2026-12-07_Bursa_1": { status: "result", finish: [4, 2, 7], scratched: [], ganyan: { "4": 3.5 } },
      "2026-12-07_Bursa_2": { status: "result", finish: [1, 5, 3], scratched: [], ganyan: { "1": 2.0 } },
      "2026-12-07_Bursa_3": { status: "result", finish: [2, 6, 1], scratched: [], ganyan: { "2": 4.2 } },
      "2026-12-07_Bursa_4": { status: "result", finish: [3, 1, 2], scratched: [], ganyan: { "3": 5.0 } },
      "2026-12-07_Bursa_5": { status: "result", finish: [6, 2, 4], scratched: [], ganyan: { "6": 2.8 } },
      "2026-12-07_Bursa_6": { status: "result", finish: [5, 1, 8], scratched: [], ganyan: { "5": 3.1 } },
    },
    altili: [
      { city: "Bursa", which: 1, start: 1, end: 6, legs: [[4], [1], [2], [3], [6], [5]], payout: 2450.5 },
    ],
    bets: {
      "2026-12-07_Bursa_1": { "İKİLİ": [["2/4", 9.4]], "PLASE": [["4", 1.8], ["2", 2.2]] },
      "2026-12-07_Bursa_6": { "1. 3'LÜ GANYAN": [["3/6/5", 180.0]] },
    },
  };

  const altWin = {
    date: "2026-12-07", kind: "altili", city: "Bursa", bet_name: "ALTILI", first_post: "14:00",
    race_ids: [1, 2, 3, 4, 5, 6].map((n) => `2026-12-07_Bursa_${n}`),
    legs: [
      { race_id: "2026-12-07_Bursa_1", no: 1, horses: [4, 2] },
      { race_id: "2026-12-07_Bursa_2", no: 2, horses: [1] },
      { race_id: "2026-12-07_Bursa_3", no: 3, horses: [2, 6] },
      { race_id: "2026-12-07_Bursa_4", no: 4, horses: [3] },
      { race_id: "2026-12-07_Bursa_5", no: 5, horses: [6, 2] },
      { race_id: "2026-12-07_Bursa_6", no: 6, horses: [5] },
    ],
    combos: 8, unit_tl: 1.25, cost_tl: 10,
    created_at_ms: Date.parse("2026-12-07T13:30:00+03:00"),
  };
  const evAlt = evaluateSavedCoupon(altWin, dayRes);
  assert.equal(evAlt.status, "win");
  assert.equal(evAlt.payout, 2450.5);
  assert.equal(evAlt.net, 2440.5);
  assert.equal(evAlt.late, false);

  const ganyanLose = {
    date: "2026-12-07", kind: "single", city: "Bursa", bet_name: "GANYAN", first_post: "14:00",
    race_ids: ["2026-12-07_Bursa_1"],
    legs: [{ race_id: "2026-12-07_Bursa_1", no: 1, horses: [2] }],
    combos: 1, unit_tl: 100, cost_tl: 100,
    created_at_ms: Date.parse("2026-12-07T14:05:00+03:00"),
  };
  const evG = evaluateSavedCoupon(ganyanLose, dayRes);
  assert.equal(evG.status, "lose");
  assert.equal(evG.payout, 0);
  assert.equal(evG.net, -100);
  assert.equal(evG.late, true);

  const g3Win = {
    date: "2026-12-07", kind: "g3", city: "Bursa", bet_name: "1. 3'LÜ GANYAN", first_post: "15:30",
    race_ids: [4, 5, 6].map((n) => `2026-12-07_Bursa_${n}`),
    legs: [
      { race_id: "2026-12-07_Bursa_4", no: 4, horses: [3, 1] },
      { race_id: "2026-12-07_Bursa_5", no: 5, horses: [6] },
      { race_id: "2026-12-07_Bursa_6", no: 6, horses: [5, 1] },
    ],
    combos: 4, unit_tl: 1, cost_tl: 4,
    created_at_ms: Date.parse("2026-12-07T15:00:00+03:00"),
  };
  const evG3 = evaluateSavedCoupon(g3Win, dayRes);
  assert.equal(evG3.status, "win");
  assert.equal(evG3.payout, 180.0);

  // Geç kayıt (evG.late=true) kasa ve karneden dışlanır
  const karne = buildPersonalKarne([altWin, ganyanLose, g3Win], { "2026-12-07": dayRes });
  assert.equal(karne.total.n, 2);
  assert.equal(karne.total.hit, 2);
  assert.equal(karne.total.lateCount, 1);
  assert.equal(karne.total.stake, 14);
  assert.equal(karne.total.ret, 2630.5);
  assert.equal(karne.total.net, 2616.5);
});

test("allocateCoupon lockedLegs (Banko & Hepsi), misli payouts, ÇİFTE/SIRALI ÜÇLÜ, and gişe close lock", () => {
  const legs = sampleLegs();
  // 2. ayak Banko [3], 3. ayak Hepsi [1,2,3,4] -> kalan bütçe diğer 4 ayağa dağılır
  const locked = [null, { horses: [3] }, { horses: [1, 2, 3, 4] }, null, null, null];
  const c = allocateCoupon(legs, { budgetTl: 200, unitTl: 1.25, strategy: "model", lockedLegs: locked });
  assert.deepEqual(c.selected[1], [3]);
  assert.deepEqual(c.selected[2], [1, 2, 3, 4]);
  assert.ok(c.cost > 0 && c.cost <= 200);
  assert.ok(Math.abs(computeHitProb(legs, c.selected) - c.hitProb) < 1e-9);

  // Gişe kapanması
  assert.equal(isCouponClosed("2026-12-08", "14:00", Date.parse("2026-12-08T13:59:00+03:00")), false);
  assert.equal(isCouponClosed("2026-12-08", "14:00", Date.parse("2026-12-08T14:00:00+03:00")), true);

  // 2x Misli Altılı, ÇİFTE, SIRALI ÜÇLÜ ve geç kayıt kasa koruması
  const dayRes = {
    date: "2026-12-08",
    races: {
      "2026-12-08_Bursa_1": { status: "result", finish: [4, 2, 7], scratched: [], ganyan: { "4": 3.5 } },
      "2026-12-08_Bursa_2": { status: "result", finish: [1, 5, 3], scratched: [], ganyan: { "1": 2.0 } },
    },
    altili: [{ city: "Bursa", which: 1, start: 1, end: 6, legs: [[4], [1], [2], [3], [6], [5]], payout: 1000.0 }],
    bets: {
      "2026-12-08_Bursa_1": { "ÜÇLÜ BAHİS": [["4/2/7", 40.0]] },
      "2026-12-08_Bursa_2": { "1. ÇİFTE": [["4/1", 12.5]] },
    },
  };
  const alt2x = {
    date: "2026-12-08", kind: "altili", city: "Bursa", bet_name: "ALTILI", first_post: "14:00",
    race_ids: [1, 2, 3, 4, 5, 6].map((n) => `2026-12-08_Bursa_${n}`),
    legs: [4, 1, 2, 3, 6, 5].map((h, i) => ({ race_id: `2026-12-08_Bursa_${i + 1}`, no: i + 1, horses: [h] })),
    combos: 1, unit_tl: 2.5, cost_tl: 2.5,
    created_at_ms: Date.parse("2026-12-08T13:30:00+03:00"),
  };
  assert.equal(evaluateSavedCoupon(alt2x, dayRes).payout, 2000.0);

  const cifte = {
    date: "2026-12-08", kind: "single", city: "Bursa", bet_name: "ÇİFTE", first_post: "14:00",
    race_ids: ["2026-12-08_Bursa_1", "2026-12-08_Bursa_2"],
    legs: [
      { race_id: "2026-12-08_Bursa_1", no: 1, horses: [4, 2] },
      { race_id: "2026-12-08_Bursa_2", no: 2, horses: [1] },
    ],
    combos: 2, unit_tl: 50, cost_tl: 100,
    created_at_ms: Date.parse("2026-12-08T13:30:00+03:00"),
  };
  const evCifte = evaluateSavedCoupon(cifte, dayRes);
  assert.equal(evCifte.status, "win");
  assert.equal(evCifte.payout, 625.0); // (100 / 2) * 12.5

  const s3 = {
    date: "2026-12-08", kind: "single", city: "Bursa", bet_name: "SIRALI ÜÇLÜ", first_post: "14:00",
    race_ids: ["2026-12-08_Bursa_1"],
    legs: [{ race_id: "2026-12-08_Bursa_1", no: 1, horses: [4, 2, 7] }],
    combos: 1, unit_tl: 50, cost_tl: 50,
    created_at_ms: Date.parse("2026-12-08T13:30:00+03:00"),
  };
  assert.equal(evaluateSavedCoupon(s3, dayRes).payout, 1000.0); // 50 * (40 / 2)

  // Geç oynanmış tutan kupon kasayı şişiremez!
  const lateWin = {
    date: "2026-12-08", kind: "single", city: "Bursa", bet_name: "GANYAN", first_post: "14:00",
    race_ids: ["2026-12-08_Bursa_1"],
    legs: [{ race_id: "2026-12-08_Bursa_1", no: 1, horses: [4] }],
    combos: 1, unit_tl: 100, cost_tl: 100,
    created_at_ms: Date.parse("2026-12-08T14:15:00+03:00"),
  };
  const wLate = computeWalletStatus({ wallet_granted_tl: 1000, wallet_unlimited: false, limits: {} }, [lateWin], { "2026-12-08": dayRes }, Date.parse("2026-12-08T15:00:00+03:00"));
  assert.equal(wLate.balance, 1000);
});

test("computeWalletStatus & checkCouponAffordability enforce balance and daily/weekly/monthly/yearly limits", () => {
  const nowMs = Date.parse("2026-12-08T12:00:00+03:00"); // Salı
  const dayRes = {
    "2026-12-07": {
      races: { "2026-12-07_Bursa_1": { status: "result", finish: [1], scratched: [], ganyan: { "1": 3.0 } } },
      altili: [], bets: {},
    },
    "2026-12-08": {
      races: { "2026-12-08_Bursa_1": { status: "scheduled", finish: [], scratched: [], ganyan: {} } },
      altili: [], bets: {},
    },
  };
  const coupons = [
    // Dün (Pzt, aynı hafta/ay/yıl): 100 TL oynandı, 300 TL kazandı (+200 net)
    {
      date: "2026-12-07", kind: "single", bet_name: "GANYAN", cost_tl: 100,
      race_ids: ["2026-12-07_Bursa_1"], legs: [{ race_id: "2026-12-07_Bursa_1", no: 1, horses: [1] }],
      created_at_ms: Date.parse("2026-12-07T11:00:00+03:00"),
    },
    // Bugün (Salı, bekliyor): 200 TL rezerve
    {
      date: "2026-12-08", kind: "single", bet_name: "GANYAN", cost_tl: 200,
      race_ids: ["2026-12-08_Bursa_1"], legs: [{ race_id: "2026-12-08_Bursa_1", no: 1, horses: [2] }],
      created_at_ms: Date.parse("2026-12-08T10:00:00+03:00"),
    },
    // Geçen hafta (aynı ay/yıl): 150 TL (sonuçsuz, bekliyor)
    {
      date: "2026-12-02", kind: "single", bet_name: "GANYAN", cost_tl: 150,
      race_ids: ["2026-12-02_Bursa_1"], legs: [{ race_id: "2026-12-02_Bursa_1", no: 1, horses: [1] }],
      created_at_ms: Date.parse("2026-12-02T10:00:00+03:00"),
    },
  ];
  const member = {
    wallet_granted_tl: 1000,
    wallet_unlimited: false,
    limits: { daily: 300, weekly: 500, monthly: 1000, yearly: 5000 },
  };
  const w = computeWalletStatus(member, coupons, dayRes, nowMs);
  assert.equal(w.unlimited, false);
  // 1000 - (100 + 200 + 150) + 300 = 850
  assert.equal(w.balance, 850);
  assert.equal(w.spent.daily, 200);
  assert.equal(w.spent.weekly, 300); // Pzt 100 + Sal 200
  assert.equal(w.spent.monthly, 450);
  assert.equal(w.spent.yearly, 450);
  assert.equal(w.remaining.daily, 100);
  assert.equal(w.remaining.weekly, 200);

  assert.equal(checkCouponAffordability(w, 100).ok, true);
  const overDaily = checkCouponAffordability(w, 120);
  assert.equal(overDaily.ok, false);
  assert.match(overDaily.reason, /Günlük/);

  // Sınırsız kasa ama haftalık limit varsa yine limiti uygular
  const wUnl = computeWalletStatus(
    { wallet_granted_tl: 0, wallet_unlimited: true, limits: { daily: null, weekly: 350, monthly: null, yearly: null } },
    coupons, dayRes, nowMs
  );
  assert.equal(wUnl.unlimited, true);
  assert.equal(wUnl.balance, null);
  assert.equal(checkCouponAffordability(wUnl, 50).ok, true);
  assert.equal(checkCouponAffordability(wUnl, 60).ok, false);
});

test("runnerValueInfo ve collectValueOpportunities: değer eşiği, koşmayan dışlama ve canlı önceliği", () => {
  const runners = [
    { n: 1, name: "FAVORİ", p: 0.40, agf: 45, out: false },     // ratio 0.89 -> değil
    { n: 2, name: "DEĞER", p: 0.18, agf: 10, out: false },      // ratio 1.80 -> DEĞER
    { n: 3, name: "KOŞMAZ", p: 0.25, agf: 5, out: true },       // out -> değil
    { n: 4, name: "DÜŞÜK_P", p: 0.06, agf: 2, out: false },     // p < 0.08 -> değil
    { n: 5, name: "DİĞER", p: 0.36, agf: 43, out: false },
  ];
  assert.equal(runnerValueInfo(runners[0], runners), null);
  assert.equal(runnerValueInfo(runners[2], runners), null);
  assert.equal(runnerValueInfo(runners[3], runners), null);
  const v = runnerValueInfo(runners[1], runners);
  assert.ok(v);
  assert.equal(v.ratio, 1.8);

  const races = [
    {
      id: "2026-12-08_Adana_1", city: "Adana", no: 1, post: "14:00", live: [],
      runners: [
        { n: 1, name: "SABAH_ADAY", p: 0.20, agf: 10, out: false }, // 2.0x sabah
        { n: 2, name: "FAV", p: 0.80, agf: 90, out: false },
      ],
    },
    {
      id: "2026-12-08_Adana_2", city: "Adana", no: 2, post: "14:30",
      live: [{ persona: "Değerci Deniz", type: "GANYAN" }],
      runners: [
        { n: 4, name: "CANLI_ADAY", p: 0.16, agf: 10, out: false }, // 1.6x canlı
        { n: 1, name: "FAV", p: 0.84, agf: 90, out: false },
      ],
    },
    {
      id: "2026-12-08_Adana_3", city: "Adana", no: 3, post: "15:00", live: [],
      runners: [
        { n: 1, p: 0.50, agf: 50, out: false },
        { n: 2, p: 0.50, agf: 50, out: false },
      ],
    },
  ];
  const opps = collectValueOpportunities(races);
  assert.equal(opps.length, 2);
  // Canlı teyitli olan sabah adayından önce gelir
  assert.equal(opps[0].race.id, "2026-12-08_Adana_2");
  assert.equal(opps[0].confirmed, true);
  assert.equal(opps[0].runner.n, 4);
  assert.equal(opps[1].race.id, "2026-12-08_Adana_1");
  assert.equal(opps[1].confirmed, false);
  assert.equal(opps[1].runner.n, 1);
});

test("buildGlobalKarne & sortGlobalKarneRows: dönem filtresi, min kupon, kazanan/kaybeden, geç kayıt ve tür kırılımı", () => {
  const nowMs = Date.parse("2026-12-10T18:00:00+03:00");
  const dayRes = {
    "2026-11-01": {
      races: { "2026-11-01_Bursa_1": { status: "result", finish: [1], scratched: [], ganyan: { "1": 5.0 } } },
      altili: [], bets: {},
    },
    "2026-12-08": {
      races: { "2026-12-08_Bursa_1": { status: "result", finish: [4, 2], scratched: [], ganyan: { "4": 4.0 } } },
      altili: [],
      bets: { "2026-12-08_Bursa_1": { "PLASE": [["4", 1.8], ["2", 2.0]] } },
    },
    "2026-12-10": {
      races: { "2026-12-10_Bursa_1": { status: "scheduled", finish: [], scratched: [], ganyan: {} } },
      altili: [], bets: {},
    },
  };

  const members = [
    { uid: "u1", name: "Kazanan Kemal", email: "kemal@ganyan.uye", role: "member", active: true, wallet_granted_tl: 1000, wallet_unlimited: false, limits: {} },
    { uid: "u2", name: "Kaybeden Kadir", email: "kadir@ganyan.uye", role: "member", active: true, wallet_granted_tl: 1000, wallet_unlimited: false, limits: {} },
    { uid: "u3", name: "Yeni Yeliz", email: "yeliz@ganyan.uye", role: "member", active: true, wallet_granted_tl: 1000, wallet_unlimited: false, limits: {} },
    { uid: "u4", name: "Pasif Pelin", email: "pelin@ganyan.uye", role: "member", active: false, wallet_granted_tl: 1000, wallet_unlimited: false, limits: {} },
  ];

  const mkSingle = (date, betName, horse, cost, createdIso, firstPost = "14:00") => ({
    date,
    kind: "single",
    city: "Bursa",
    bet_name: betName,
    first_post: firstPost,
    race_ids: [`${date}_Bursa_1`],
    legs: [{ race_id: `${date}_Bursa_1`, no: 1, horses: [horse] }],
    combos: 1,
    unit_tl: cost,
    cost_tl: cost,
    created_at_ms: Date.parse(createdIso),
  });

  const couponsByUid = {
    // u1: 1 Kasım'da +400 net (100->500), 8 Aralık'ta GANYAN +300 net (100->400) ve PLASE +100 net (100->200), +1 geç kayıt dışlanmalı
    u1: [
      mkSingle("2026-11-01", "GANYAN", 1, 100, "2026-11-01T13:00:00+03:00"),
      mkSingle("2026-12-08", "GANYAN", 4, 100, "2026-12-08T13:00:00+03:00"),
      mkSingle("2026-12-08", "PLASE", 2, 100, "2026-12-08T13:10:00+03:00"),
      mkSingle("2026-12-08", "GANYAN", 4, 500, "2026-12-08T14:15:00+03:00"), // geç kayıt!
    ],
    // u2: 8 Aralık'ta 2 kaybeden ganyan (-250 TL)
    u2: [
      mkSingle("2026-12-08", "GANYAN", 2, 150, "2026-12-08T13:00:00+03:00"),
      mkSingle("2026-12-08", "GANYAN", 2, 100, "2026-12-08T13:05:00+03:00"),
    ],
    // u3: yalnız bekleyen kupon
    u3: [
      mkSingle("2026-12-10", "GANYAN", 1, 50, "2026-12-10T13:00:00+03:00"),
    ],
    // u4: hiç kupon yok
    u4: [],
  };

  // Tüm zamanlar
  const gAll = buildGlobalKarne(members, couponsByUid, dayRes, { period: "all", minCoupons: 0, nowMs });
  assert.equal(gAll.summary.totalMembers, 4);
  assert.equal(gAll.summary.activePlayers, 3);
  assert.equal(gAll.summary.settledPlayers, 2);
  assert.equal(gAll.summary.n, 5);
  assert.equal(gAll.summary.hit, 3);
  assert.equal(gAll.summary.wait, 1);
  assert.equal(gAll.summary.lateCount, 1);
  assert.equal(gAll.summary.stake, 550);
  assert.equal(gAll.summary.ret, 1100);
  assert.equal(gAll.summary.net, 550);
  assert.equal(gAll.summary.roi, 100);
  assert.equal(gAll.summary.winners, 1);
  assert.equal(gAll.summary.losers, 1);
  assert.equal(gAll.topWinners[0].uid, "u1");
  assert.equal(gAll.topLosers[0].uid, "u2");

  // Bahis türü kırılımı (u1: GANYAN 2/2, PLASE 1/1)
  const u1Row = gAll.rows.find((r) => r.uid === "u1");
  assert.equal(u1Row.byType.length, 2);
  assert.equal(u1Row.byType[0].type, "GANYAN");
  assert.equal(u1Row.byType[0].n, 2);
  assert.equal(u1Row.byType[0].net, 700);
  assert.equal(u1Row.byType[1].type, "PLASE");
  assert.equal(u1Row.byType[1].net, 100);
  // Güncel kasa: 1000 - 300 + 1100 = 1800 (geç kayıt hariç)
  assert.equal(u1Row.wallet.balance, 1800);

  // Son 7 gün (1 Kasım hariç kalır -> u1 yalnız 8 Aralık: stake 200, ret 600, net +400)
  const g7 = buildGlobalKarne(members, couponsByUid, dayRes, { period: "7d", minCoupons: 0, nowMs });
  const u1_7 = g7.rows.find((r) => r.uid === "u1");
  assert.equal(u1_7.n, 2);
  assert.equal(u1_7.net, 400);
  assert.equal(g7.summary.n, 4);
  assert.equal(g7.summary.net, 150);

  // Minimum 3 kupon filtresi -> u1 (3 kupon) kalır, u2 (2 kupon) visibleRows ve topLosers dışına çıkar
  const gMin3 = buildGlobalKarne(members, couponsByUid, dayRes, { period: "all", minCoupons: 3, nowMs });
  assert.equal(gMin3.visibleRows.length, 1);
  assert.equal(gMin3.visibleRows[0].uid, "u1");
  assert.equal(gMin3.topLosers.length, 0);

  // Sıralama kontrolü: net_asc en çok kaybedeni başa alır, n=0 olanlar yine sonda (bekleyen u3, boş u4'ten önce)
  const asc = sortGlobalKarneRows(gAll.visibleRows, "net_asc");
  assert.deepEqual(asc.map((r) => r.uid), ["u2", "u1", "u3", "u4"]);
  const desc = sortGlobalKarneRows(gAll.visibleRows, "net_desc");
  assert.deepEqual(desc.map((r) => r.uid), ["u1", "u2", "u3", "u4"]);
  const byHit = sortGlobalKarneRows(gAll.visibleRows, "hit_desc");
  assert.deepEqual(byHit.map((r) => r.uid), ["u1", "u2", "u3", "u4"]);
});

test("shared/coupon_math_vectors.json matches JS coupon_math results", () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const vec = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "shared", "coupon_math_vectors.json"), "utf8"));
  for (const c of vec.allocate_cases) {
    const out = allocateCoupon(c.legs, {
      budgetTl: c.budgetTl,
      unitTl: c.unitTl,
      strategy: c.strategy,
      lockedLegs: c.lockedLegs,
    });
    assert.ok(out.cost > 0 && out.cost <= c.budgetTl, c.name);
    assert.equal(out.selected.length, c.legs.length, c.name);
  }
  for (const vc of vec.value_cases) {
    for (const r of vc.runners) {
      const info = runnerValueInfo(r, vc.runners);
      const exp = vc.expectedRatioByNo[String(r.n)];
      assert.equal(info ? info.ratio : null, exp);
    }
  }
  for (const sc of vec.settle_cases) {
    const ev = evaluateSavedCoupon(sc.coupon, sc.dayRes);
    assert.equal(ev.status, sc.expected.status, sc.name);
    assert.equal(ev.payout, sc.expected.payout, sc.name);
    assert.equal(ev.net, sc.expected.net, sc.name);
    assert.equal(ev.late, sc.expected.late, sc.name);
  }
});

