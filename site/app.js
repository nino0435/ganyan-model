import { deleteApp, initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-functions.js";

import {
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
  strategyLabel,
} from "./coupon_math.js?v=20261210-3";

const firebaseConfig = {
  apiKey: "AIzaSyDulIBhI3sQvuTwo_XGVcfLhn1cxbKZ30Y",
  authDomain: "ganyan-kupon.firebaseapp.com",
  projectId: "ganyan-kupon",
  storageBucket: "ganyan-kupon.firebasestorage.app",
  messagingSenderId: "944390036543",
  appId: "1:944390036543:web:c067fc73c3a57283562c8a",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app, "europe-west1");

const REFRESH_MS = 90000;
const SVG_NS = "http://www.w3.org/2000/svg";
const money = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const signed = (n) => `${Math.round(n) > 0 ? "+" : ""}${whole.format(Math.round(n))} TL`;

let currentUser = null;
let currentMember = null;
let isLegacyMember = false;
let currentEntitlement = null;
let hasProClaim = false;
let unlockedAnalysis = {};
let unlockIds = new Set();
let webUnlocksUsed = 0;
let pendingUnlockRace = null;
let data = null;
let tab = "races";
let lastFetch = 0;
let drawnKey = "";
let failed = false;
let unsubCoupons = null;
let unsubMembers = null;
let unsubMemberDoc = null;
let unsubLedger = null;
let unsubEntitlement = null;
let unsubUnlocks = null;
let unsubQuota = null;
let refreshTimer = null;
let tickTimer = null;

function isProUser() {
  return Boolean(isLegacyMember || currentEntitlement?.pro === true || hasProClaim);
}
let savedCoupons = [];
let userLedger = [];
let membersList = [];
let dayResults = {};
let savedDateFilter = "all";
let karneView = "my";            // "my" | "personas" | "days" | "global"
let personaTrack = "morning";    // "morning" | "live"
let personaSort = "net";         // "net" | "roi" | "hit" | "default"
let bultenSort = "model";        // "no" | "model"
let racesFilter = "all";         // "all" | "value"
let racesCity = "all";           // "all" | city
let hideFinishedRaces = false;
let readyKind = "altili";        // "altili" | "multi"
let readyCity = "all";           // "all" | city
let adminView = "members";       // "members" | "karne"
const adminKarne = {
  loaded: false,
  loading: false,
  error: "",
  loadedAt: null,
  couponsByUid: {},
  failedUids: [],
  period: "all",       // "all" | "30d" | "7d"
  minCoupons: 0,       // 0 | 5 | 10
  sort: "net_desc",    // "net_desc" | "net_asc" | "roi_desc" | "roi_asc" | "hit_desc" | "n_desc"
  expandedUid: null,
};
function resetAdminKarne() {
  adminView = "members";
  if (karneView === "global") karneView = "my";
  adminKarne.loaded = false;
  adminKarne.loading = false;
  adminKarne.error = "";
  adminKarne.loadedAt = null;
  adminKarne.couponsByUid = {};
  adminKarne.failedUids = [];
  adminKarne.expandedUid = null;
}
const DEFAULT_USER_DOMAIN = "@ganyan.uye";
function toAuthEmail(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  return s.includes("@") ? s : `${s}${DEFAULT_USER_DOMAIN}`;
}
function displayUsername(email) {
  const s = String(email || "");
  return s.endsWith(DEFAULT_USER_DOMAIN) ? s.slice(0, -DEFAULT_USER_DOMAIN.length) : s;
}

let toastMsg = "";
let toastAction = null;
let toastTimer = null;
let pendingDeleteId = null;

const openRaces = new Set();

const adminFormState = {
  email: "",
  password: "",
  name: "",
  role: "member",
  walletGranted: "1000",
  walletUnlimited: false,
  limitDaily: "",
  limitWeekly: "",
  limitMonthly: "",
  limitYearly: "",
  showPass: false,
  busy: false,
  error: "",
  togglingUid: null,
};

const LEDGER_KIND_TR = {
  grant: "Başlangıç",
  topup: "Yükleme",
  chip_sale: "Çip Satışı",
  adjust: "Düzeltme",
  refund: "İade",
};

const PERIOD_KEYS = [
  ["daily", "Günlük"],
  ["weekly", "Haftalık"],
  ["monthly", "Aylık"],
  ["yearly", "Yıllık"],
];

function myWalletStatus() {
  if (!isLegacyMember) {
    return computeWalletStatus({ wallet_unlimited: true, limits: {} }, savedCoupons, dayResults);
  }
  return computeWalletStatus(currentMember, savedCoupons, dayResults);
}

function parseOptionalLimit(str) {
  const s = String(str ?? "").trim();
  if (!s) return null;
  const normalized = s.replace(/\s+/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(normalized)) return NaN;
  const v = Number(normalized);
  if (!Number.isFinite(v) || v < 0 || v > 100000000) return NaN;
  return Math.round(v * 100) / 100;
}

function parseSignedAmount(str) {
  const s = String(str ?? "").trim();
  if (!s) return 0;
  const normalized = s.replace(/\s+/g, "").replace(",", ".");
  if (!/^[+-]?\d+(\.\d+)?$/.test(normalized)) return NaN;
  const v = Number(normalized);
  if (!Number.isFinite(v) || Math.abs(v) > 10000000) return NaN;
  return Math.round(v * 100) / 100;
}

function formatLimitSummary(limits) {
  if (!limits) return "Limitsiz";
  const active = PERIOD_KEYS
    .filter(([k]) => typeof limits[k] === "number")
    .map(([k, lbl]) => `${lbl} ${whole.format(limits[k])} TL`);
  return active.length ? active.join(" · ") : "Limitsiz";
}

function renderWalletBar(wallet) {
  if (!wallet) return null;
  const balText = wallet.unlimited ? "Sınırsız" : `${money.format(wallet.balance)} TL`;
  const subText = wallet.unlimited
    ? (wallet.pendingStake > 0
      ? `Sınırsız sanal kasa · bekleyen kupon ${money.format(wallet.pendingStake)} TL`
      : "Sınırsız sanal kasa")
    : `Verilen ${whole.format(wallet.granted)} · Harcanan ${whole.format(wallet.spentAll)} · İkramiye ${whole.format(wallet.returnedAll)} TL` +
      (wallet.pendingStake > 0 ? ` (${whole.format(wallet.pendingStake)} TL beklemede)` : "");

  const chips = [];
  for (const [k, lbl] of PERIOD_KEYS) {
    const lim = wallet.limits?.[k];
    if (lim == null) continue;
    const sp = wallet.spent?.[k] ?? 0;
    const rem = wallet.remaining?.[k] ?? 0;
    const cls = rem <= 0 ? "limit-chip over" : (lim > 0 && rem / lim <= 0.2) ? "limit-chip low" : "limit-chip";
    chips.push(el("span", cls, `${lbl}: ${whole.format(sp)} / ${whole.format(lim)} TL`));
  }
  if (!chips.length) {
    chips.push(el("span", "limit-chip", "Harcama limiti: Yok"));
  }

  const isLow = !wallet.unlimited && wallet.balance <= 0;
  return el(
    "div",
    isLow ? "wallet-bar warn" : "wallet-bar",
    el("div", "wallet-main",
      el("div", "wallet-ico", svgIcon("ico-wallet")),
      el("div", "",
        el("div", "wallet-bal", `Sanal Kasa: ${balText}`),
        el("div", "wallet-sub", subText)
      )
    ),
    el("div", "wallet-chips", ...chips)
  );
}

const builder = {
  mode: "multi",          // "multi" | "single"
  poolId: "",
  budgetTl: 200,
  baseUnitTl: 1.25,
  misli: 1,
  unitTl: 1.25,
  strategy: "model",      // "model" | "surpriz" | "agf"
  planMode: "single",     // "single" | "multi2" | "multi3" | "tiers"
  sortBy: "no",           // "no" | "model"
  lockedLegs: {},         // { [legIdx]: { kind: "banko" | "hepsi", horses: number[] } }
  drafts: [],
  savingIdx: null,
  singleRaceId: "",
  singleBet: "GANYAN",
  singleStake: 50,
  singleSelected: [],
  singleSelected2: [],
  singleNote: "",
};

function sortRunnersList(runners, by = "no") {
  const arr = [...(runners || [])];
  if (by === "model") {
    return arr.sort((a, b) => (b.p ?? -1) - (a.p ?? -1) || (b.agf ?? -1) - (a.agf ?? -1) || a.n - b.n);
  }
  return arr.sort((a, b) => a.n - b.n);
}

function runnerMetaLine(h) {
  const bits = [];
  if (h.jk) bits.push(h.jk);
  if (h.kg != null) bits.push(`${String(h.kg).replace(".", ",")} kg`);
  if (h.st != null) bits.push(`St:${h.st}`);
  if (h.hp != null) bits.push(`HP:${Math.round(h.hp)}`);
  if (h.s6) bits.push(`Son 6: ${h.s6}`);
  if (h.kgs != null) bits.push(`KGS:${h.kgs}`);
  return bits.join(" · ");
}

function runnerTooltip(h, val = null) {
  const parts = [`${h.n} ${h.name || ""}`.trim()];
  if (h.p != null) parts.push(`Model %${Math.round(h.p * 100)}`);
  if (h.agf != null) parts.push(`AGF %${Math.round(h.agf)}`);
  if (val) parts.push(`DEĞER ×${val.ratio} (piyasanın gözden kaçırdığı aday)`);
  if (h.g != null) parts.push(`Ganyan ${money.format(h.g)}`);
  const meta = runnerMetaLine(h);
  if (meta) parts.push(meta);
  if (h.out) parts.push("KOŞMUYOR");
  return parts.join(" · ");
}

function nextCityRace(race) {
  if (!race || !data?.races) return null;
  return data.races.find((x) => x.city === race.city && x.no === race.no + 1) || null;
}

function mapBetTypeForBuilder(rawType) {
  const t = String(rawType || "").toUpperCase();
  if (t.startsWith("ÇİFTE")) return "ÇİFTE";
  if (t === "GANYAN" || t === "PLASE" || t === "İKİLİ" || t === "SIRALI İKİLİ" || t === "ÜÇLÜ BAHİS" || t === "SIRALI ÜÇLÜ") {
    return t;
  }
  return null;
}

function transferRaceBetToBuilder(race, betGroup = null) {
  if (!race) return;
  builder.mode = "single";
  builder.singleRaceId = race.id;
  builder.singleSelected = [];
  builder.singleSelected2 = [];
  builder.singleNote = "";
  if (betGroup) {
    const mapped = mapBetTypeForBuilder(betGroup.type);
    if (mapped) builder.singleBet = mapped;
    const picks = (betGroup.picks || []).filter((h) => !h.out).map((h) => Number(h.n));
    if (mapped === "ÇİFTE" && picks.length >= 2) {
      builder.singleSelected = [picks[0]];
      builder.singleSelected2 = [picks[1]];
    } else if (picks.length) {
      builder.singleSelected = picks;
    }
    if (betGroup.who?.length) {
      builder.singleNote = `${betGroup.who[0]} önerisi`.slice(0, 200);
    }
  }
  tab = "builder";
  showToast(
    betGroup
      ? `${race.city} ${race.no}. koşu ${builder.singleBet} Kupon Yap’a aktarıldı ✓`
      : `${race.city} ${race.no}. koşu seçildi ✓`
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function transferValueOppToBuilder(race, runner, betType = "PLASE") {
  if (!race || !runner) return;
  builder.mode = "single";
  builder.singleRaceId = race.id;
  builder.singleBet = betType;
  builder.singleSelected = [Number(runner.n)];
  builder.singleSelected2 = [];
  const val = runnerValueInfo(runner, race.runners);
  builder.singleNote = `Değer fırsatı${val ? ` (×${val.ratio})` : ""} · ${betType === "PLASE" ? "Plase" : "Ganyan"}`;
  tab = "builder";
  showToast(`${race.city} ${race.no}. koşu #${runner.n} ${betType} Kupon Yap’a aktarıldı ✓`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function findMatchingPool(c, isAltili) {
  const pools = availablePools();
  if (isAltili) {
    return pools.find((p) => p.kind === "altili" && p.city === c.city && p.start === c.start) || null;
  }
  return pools.find((p) => p.kind !== "altili" && p.city === c.city && p.start === c.start && p.end === c.end && (p.name === c.name || p.bet_name === c.name))
    || pools.find((p) => p.city === c.city && p.start === c.start && p.end === c.end)
    || null;
}

function transferPoolCouponToBuilder(c, isAltili) {
  const pool = findMatchingPool(c, isAltili);
  if (!pool) {
    showToast("Bu oyunun havuz bilgisi bulunamadı.");
    return;
  }
  const legsRunners = poolLegsRunners(pool);
  const selected = (c.legs || []).map((sel, i) => {
    const outSet = new Set((legsRunners[i] || []).filter((h) => h.out).map((h) => h.n));
    const clean = sel.map(Number).filter((n) => !outSet.has(n));
    return clean.length ? clean : sel.map(Number);
  });
  const k = selected.map((s) => s.length);
  const combos = k.reduce((a, b) => a * b, 1);
  const baseUnit = pool.unit_tl || 1.25;
  const cost = Math.round(combos * baseUnit * 100) / 100;
  const hitProb = computeHitProb(legsRunners, selected, pool.kind === "p7");

  builder.mode = "multi";
  builder.poolId = pool.id;
  builder.baseUnitTl = baseUnit;
  builder.misli = 1;
  builder.unitTl = baseUnit;
  builder.planMode = "single";
  builder.lockedLegs = {};
  builder.drafts = [{
    selected,
    k,
    combos,
    cost,
    hitProb,
    fallbackAgf: false,
    strategy: "manual",
    isManual: true,
    customLabel: `${c.persona} Kuponu`,
    note: `${c.persona} önerisi`.slice(0, 200),
    key: `${pool.id}_imp_${Date.now()}`,
  }];
  tab = "builder";
  showToast(`${c.persona} kuponu Kupon Yap’a aktarıldı — inceleyip kaydedebilir veya düzenleyebilirsiniz.`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------------------------------------------------------------- yardımcılar & SVG ikonlar
function svgIcon(id, cls = "ico") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", cls);
  svg.setAttribute("width", cls === "ico-sm" ? "17" : "20");
  svg.setAttribute("height", cls === "ico-sm" ? "17" : "20");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}

function initialsOf(name, email) {
  const src = String(name || "").trim() || String(email || "").split("@")[0].trim();
  if (!src) return "?";
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase("tr-TR");
  }
  return parts[0].slice(0, 1).toLocaleUpperCase("tr-TR");
}

function formatTrTimestamp(ts) {
  if (!ts) return "—";
  const ms = ts?.toMillis ? ts.toMillis() : (typeof ts === "number" ? ts : Date.parse(ts));
  if (!ms || Number.isNaN(ms)) return "—";
  const d = new Date(ms);
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
const trDate = (d) => (d ? String(d).split("-").reverse().join(".") : "");
const startMs = (post) => (post && data?.date ? Date.parse(`${data.date}T${post}:00+03:00`) : NaN);
const raceName = (r) => `${r.city} ${r.no}. koşu`;

function left(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const mmss = `${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  return h ? `${h}:${mmss}` : mmss;
}

function el(tag, cls, ...kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false));
  return e;
}

function btn(content, cls, onClick, attrs = {}) {
  const b = el("button", cls);
  b.type = attrs.type || "button";
  if (Array.isArray(content)) b.append(...content.filter(Boolean));
  else if (content !== null && content !== undefined && content !== "") b.append(content);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "type" || v === undefined || v === null) continue;
    if (k === "disabled") b.disabled = Boolean(v);
    else b.setAttribute(k, String(v));
  }
  if (onClick) b.addEventListener("click", onClick);
  return b;
}

function timer(post, cls) {
  const e = el("span", cls);
  e.dataset.post = post || "";
  return e;
}

function mark(res, pay) {
  if (res === "win") return el("span", "res win", pay == null ? "✓" : `✓ ${money.format(pay)} TL`);
  if (res === "lose") return el("span", "res lose", "✗");
  if (res === "void") return el("span", "res void", "sayılmadı");
  return null;
}

function showToast(msg, action = null) {
  toastMsg = msg;
  toastAction = action;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMsg = "";
    toastAction = null;
    if (tab === "builder" || tab === "karne" || tab === "admin") draw();
  }, 4500);
  draw();
}

function renderToast() {
  if (!toastMsg) return null;
  return el("div", "toast",
    el("span", "", toastMsg),
    toastAction ? btn(toastAction.label, "toast-link", () => {
      const fn = toastAction.onClick;
      toastMsg = "";
      toastAction = null;
      fn();
    }) : null
  );
}

async function copyCouponText(title, legsTextLines, footerLine = "") {
  const text = [title, ...legsTextLines, footerLine].filter(Boolean).join("\n");
  try {
    await navigator.clipboard.writeText(text);
    showToast("Kupon metni kopyalandı ✓");
  } catch {
    showToast("Kopyalama desteklenmedi.");
  }
}

function parsePositiveNum(str, fallback) {
  const v = Number(String(str || "").replace(",", ".").replace(/[^0-9.]/g, ""));
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

function shortName(name) {
  if (!name) return "";
  const s = String(name).trim();
  return s.length > 14 ? `${s.slice(0, 13)}…` : s;
}

function racesById() {
  const map = new Map();
  for (const r of data?.races || []) map.set(r.id, r);
  return map;
}

function availablePools() {
  if (data?.pools?.length) return data.pools;
  const out = [];
  const seen = new Set();
  const rMap = racesById();
  for (const c of data?.altili || []) {
    const key = `${c.city}|altili|${c.start}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const rids = [];
    for (let n = c.start; n <= c.end; n++) rids.push(`${data.date}_${c.city}_${n}`);
    if (rids.every((id) => rMap.has(id))) {
      out.push({
        id: key, kind: "altili", name: "ALTILI GANYAN", bet_name: "ALTILI",
        city: c.city, start: c.start, end: c.end, post: c.post, race_ids: rids, unit_tl: 1.25,
      });
    }
  }
  return out;
}

// ---------------------------------------------------------------- tema & boyut
const dark = matchMedia("(prefers-color-scheme: dark)");
const themeBtn = document.getElementById("tema");
const themeUse = document.getElementById("tema-use");
const isDark = () => (document.documentElement.dataset.theme || (dark.matches ? "dark" : "light")) === "dark";
const themeIcon = () => {
  const darkOn = isDark();
  themeUse.setAttribute("href", darkOn ? "#ico-sun" : "#ico-moon");
  themeBtn.setAttribute("aria-label", darkOn ? "Açık temaya geç" : "Koyu temaya geç");
  themeBtn.title = darkOn ? "Açık tema" : "Koyu tema";
  document.querySelector("meta[name=theme-color]").content = darkOn ? "#0c100e" : "#f2f1ec";
};
themeBtn.addEventListener("click", () => {
  const t = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("tema", t); } catch {}
  themeIcon();
});
dark.addEventListener("change", themeIcon);
themeIcon();

const sizeBtn = document.getElementById("boyut");
const sizeState = () => sizeBtn.setAttribute("aria-pressed", String(document.documentElement.dataset.size === "big"));
sizeBtn.addEventListener("click", () => {
  const b = document.documentElement.dataset.size === "big" ? "" : "big";
  document.documentElement.dataset.size = b;
  try { localStorage.setItem("boyut", b); } catch {}
  sizeState();
});
sizeState();

// ---------------------------------------------------------------- giriş, çıkış & profil diyaloğu
const topbarEl = document.getElementById("topbar");
const brandHomeEl = document.getElementById("brand-home");
const authDialog = document.getElementById("auth-dialog");
const authCloseX = document.getElementById("auth-close-x");
const authSubtitle = document.getElementById("auth-subtitle");
const appleSignInBtn = document.getElementById("btn-apple-signin");
const googleSignInBtn = document.getElementById("btn-google-signin");
const loginOpenBtn = document.getElementById("login-open-btn");
const unlockDialog = document.getElementById("unlock-dialog");
const unlockBody = document.getElementById("unlock-body");
const unlockCloseX = document.getElementById("unlock-close-x");
const paywallDialog = document.getElementById("paywall-dialog");
const paywallCloseX = document.getElementById("paywall-close-x");
const paywallOkBtn = document.getElementById("paywall-ok");

function openAuthModal(subtitle = "Devam etmek için tek tıkla giriş yapın.") {
  if (authSubtitle) authSubtitle.textContent = subtitle;
  if (loginError) loginError.textContent = "";
  authDialog?.showModal();
}

function openPaywallModal() {
  paywallDialog?.showModal();
}

function goHome() {
  const needDraw = tab !== "races" || racesFilter !== "all" || racesCity !== "all";
  tab = "races";
  racesFilter = "all";
  racesCity = "all";
  if (needDraw) draw();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
brandHomeEl?.addEventListener("click", (e) => {
  e.preventDefault();
  goHome();
});
topbarEl?.addEventListener("click", (e) => {
  if (e.target.closest("a, button, .header-actions")) return;
  goHome();
});
const appEl = document.getElementById("app");
const navSlot = document.getElementById("nav-slot");
const statusEl = document.getElementById("status");
const walletPillBtn = document.getElementById("wallet-pill");
const adminHeaderBtn = document.getElementById("admin-btn");
const profileBtn = document.getElementById("profil-btn");
const profileDialog = document.getElementById("profile-dialog");
const profileBody = document.getElementById("profile-body");
const profileCloseX = document.getElementById("profile-close-x");
const walletDialog = document.getElementById("wallet-dialog");
const walletBody = document.getElementById("wallet-body");
const walletCloseX = document.getElementById("wallet-close-x");
const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("login-email");
const passInput = document.getElementById("login-pass");
const togglePassBtn = document.getElementById("toggle-pass");
const togglePassUse = document.getElementById("toggle-pass-use");
const loginSubmit = document.getElementById("login-submit");
const loginError = document.getElementById("login-error");
const signupForm = document.getElementById("signup-form");
const signupEmailInput = document.getElementById("signup-email");
const signupPassInput = document.getElementById("signup-pass");
const signupSubmit = document.getElementById("signup-submit");
const signupError = document.getElementById("signup-error");

// Safari fallback for closedby="any" light dismiss
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e, dlg) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dlg of [profileDialog, walletDialog, authDialog, unlockDialog, paywallDialog].filter(Boolean)) {
    let pressedOutside = false;
    dlg.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, dlg); });
    dlg.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, dlg)) dlg.close("close");
    });
  }
}
walletCloseX.addEventListener("click", () => walletDialog.close("close"));
authCloseX?.addEventListener("click", () => authDialog?.close("close"));
unlockCloseX?.addEventListener("click", () => unlockDialog?.close("close"));
paywallCloseX?.addEventListener("click", () => paywallDialog?.close("close"));
paywallOkBtn?.addEventListener("click", () => paywallDialog?.close("close"));
loginOpenBtn?.addEventListener("click", () => openAuthModal("Hesabınıza tek tıkla giriş yapın."));

async function signInWithProvider(providerName) {
  if (loginError) loginError.textContent = "";
  try {
    const provider = providerName === "apple"
      ? new OAuthProvider("apple.com")
      : new GoogleAuthProvider();
    if (providerName === "apple") provider.addScope("email");
    await signInWithPopup(auth, provider);
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
    if (code === "auth/operation-not-allowed") {
      loginError.textContent = `${providerName === "apple" ? "Apple" : "Google"} ile giriş henüz Firebase Console’da etkinleştirilmedi.`;
    } else {
      loginError.textContent = "Giriş yapılamadı. Tekrar deneyin.";
    }
  }
}
appleSignInBtn?.addEventListener("click", () => signInWithProvider("apple"));
googleSignInBtn?.addEventListener("click", () => signInWithProvider("google"));

togglePassBtn.addEventListener("click", () => {
  const show = passInput.type === "password";
  passInput.type = show ? "text" : "password";
  togglePassBtn.setAttribute("aria-pressed", String(show));
  togglePassBtn.setAttribute("aria-label", show ? "Şifreyi gizle" : "Şifreyi göster");
  togglePassBtn.title = show ? "Şifreyi gizle" : "Şifreyi göster";
  togglePassUse.setAttribute("href", show ? "#ico-eye-off" : "#ico-eye");
});

emailInput.addEventListener("input", () => { loginError.textContent = ""; emailInput.removeAttribute("aria-invalid"); });
passInput.addEventListener("input", () => { loginError.textContent = ""; passInput.removeAttribute("aria-invalid"); });

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";
  const rawUser = emailInput.value.trim();
  const authEmail = toAuthEmail(rawUser);
  const pass = passInput.value;
  if (!rawUser || /\s/.test(rawUser) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authEmail)) {
    emailInput.setAttribute("aria-invalid", "true");
    loginError.textContent = "Geçerli bir kullanıcı adı girin.";
    emailInput.focus();
    return;
  }
  if (!pass) {
    passInput.setAttribute("aria-invalid", "true");
    loginError.textContent = "Şifrenizi girin.";
    passInput.focus();
    return;
  }
  loginSubmit.disabled = true;
  loginSubmit.textContent = "Giriş yapılıyor…";
  try {
    await signInWithEmailAndPassword(auth, authEmail, pass);
    passInput.value = "";
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
      loginError.textContent = "Kullanıcı adı veya şifre hatalı.";
    } else if (code === "auth/too-many-requests") {
      loginError.textContent = "Çok fazla deneme yapıldı. Biraz bekleyip tekrar deneyin.";
    } else if (code === "auth/user-disabled") {
      loginError.textContent = "Bu hesap devre dışı bırakılmış.";
    } else {
      loginError.textContent = "Giriş yapılamadı. Bağlantınızı kontrol edip tekrar deneyin.";
    }
    passInput.focus();
  } finally {
    loginSubmit.disabled = false;
    loginSubmit.textContent = "Giriş Yap";
  }
});

signupEmailInput.addEventListener("input", () => { signupError.textContent = ""; signupEmailInput.removeAttribute("aria-invalid"); });
signupPassInput.addEventListener("input", () => { signupError.textContent = ""; signupPassInput.removeAttribute("aria-invalid"); });

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  signupError.textContent = "";
  const email = signupEmailInput.value.trim().toLowerCase();
  const pass = signupPassInput.value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    signupEmailInput.setAttribute("aria-invalid", "true");
    signupError.textContent = "Geçerli bir e-posta adresi girin.";
    signupEmailInput.focus();
    return;
  }
  if (pass.length < 8) {
    signupPassInput.setAttribute("aria-invalid", "true");
    signupError.textContent = "Şifre en az 8 karakter olmalı.";
    signupPassInput.focus();
    return;
  }
  signupSubmit.disabled = true;
  signupSubmit.textContent = "Üyelik oluşturuluyor…";
  try {
    // Hesap açılınca onAuthStateChanged, members dışındaki Ücretsiz üyelik profilini (user_profiles) kendisi yazar.
    await createUserWithEmailAndPassword(auth, email, pass);
    signupPassInput.value = "";
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/email-already-in-use") {
      signupError.textContent = "Bu e-posta ile zaten üyelik var. Giriş yapın.";
    } else if (code === "auth/invalid-email") {
      signupError.textContent = "Geçerli bir e-posta adresi girin.";
    } else if (code === "auth/weak-password") {
      signupError.textContent = "Şifre en az 8 karakter olmalı.";
    } else if (code === "auth/too-many-requests") {
      signupError.textContent = "Çok fazla deneme yapıldı. Biraz bekleyip tekrar deneyin.";
    } else if (code === "auth/operation-not-allowed") {
      signupError.textContent = "E-posta ile üyelik şu an kapalı.";
    } else {
      signupError.textContent = "Üyelik oluşturulamadı. Bağlantınızı kontrol edip tekrar deneyin.";
    }
    signupPassInput.focus();
  } finally {
    signupSubmit.disabled = false;
    signupSubmit.textContent = "E-posta ile Üye Ol";
  }
});

function renderProfileContent() {
  if (!currentUser || !currentMember) return;
  const name = currentMember.name || currentUser.displayName || currentUser.email?.split("@")[0] || "Üye";
  const ini = initialsOf(name, currentUser.email);
  const roleLabel = currentMember.role === "admin" ? "Yönetici" : isLegacyMember ? "Kurucu Üye" : isProUser() ? "KENTER Pro" : "Ücretsiz Üye";
  const pk = buildPersonalKarne(savedCoupons, dayResults);
  const karneSummary = pk.total.n
    ? `${pk.total.hit}/${pk.total.n} tuttu · ${signed(pk.total.net)}`
    : savedCoupons.length
      ? `${savedCoupons.length} kupon (sonuç bekliyor)`
      : "Henüz kupon yok";

  const rows = [
    el("div", "profile-row", el("span", "k", "Hesap"), el("span", "v", displayUsername(currentMember.email || currentUser.email || name))),
    el("div", "profile-row", el("span", "k", "Katman"), el("span", "v", isProUser() ? "KENTER Pro" : "Ücretsiz")),
    el("div", "profile-row", el("span", "k", "Kayıtlı kuponlarım"), el("span", "v", karneSummary)),
  ];
  if (isLegacyMember) {
    const w = myWalletStatus();
    const walletLabel = w.unlimited ? "Sınırsız" : `${money.format(w.balance)} TL`;
    const activeLimParts = PERIOD_KEYS
      .filter(([k]) => w.limits[k] != null)
      .map(([k, lbl]) => `${lbl} ${whole.format(w.spent[k])}/${whole.format(w.limits[k])} TL`);
    rows.splice(2, 0,
      el("div", "profile-row", el("span", "k", "Sanal Kasa"), el("span", "v", walletLabel)),
      el("div", "profile-row", el("span", "k", "Harcama limitleri"), el("span", "v", activeLimParts.length ? activeLimParts.join(" · ") : "Limitsiz"))
    );
  } else {
    rows.push(
      el("div", "profile-row", el("span", "k", "Günlük web önizleme"), el("span", "v", `${Math.max(0, 1 - webUnlocksUsed)} / 1 kalan`))
    );
  }
  if (currentMember.createdAt) {
    rows.push(el("div", "profile-row", el("span", "k", "Üyelik tarihi"), el("span", "v", formatTrTimestamp(currentMember.createdAt))));
  }

  profileBody.replaceChildren(
    el("div", "profile-hero",
      el("div", "profile-avatar-lg", ini),
      el("div", "",
        el("div", "name", name),
        el("div", "row",
          el("span", isProUser() ? "badge accent" : "badge", roleLabel),
          el("span", "res win", "Aktif")
        )
      )
    ),
    el("div", "profile-list", ...rows)
  );
}

function openProfileModal() {
  if (!currentUser || !currentMember) return;
  renderProfileContent();
  profileDialog.showModal();
}

function updateHeaderControls() {
  if (loginOpenBtn) loginOpenBtn.hidden = Boolean(currentUser);
  if (!currentUser || !currentMember) {
    if (walletPillBtn) walletPillBtn.hidden = true;
    if (adminHeaderBtn) adminHeaderBtn.hidden = true;
    return;
  }
  if (walletPillBtn) {
    if (isLegacyMember) {
      const w = myWalletStatus();
      const balTxt = w.unlimited ? "Sınırsız" : `${whole.format(w.balance)} TL`;
      walletPillBtn.replaceChildren(svgIcon("ico-wallet", "ico-sm"), el("span", "", balTxt));
      walletPillBtn.classList.toggle("low", !w.unlimited && w.balance <= 0);
    } else {
      walletPillBtn.replaceChildren(el("span", "", isProUser() ? "KENTER Pro" : "Pro’ya Geç"));
      walletPillBtn.classList.remove("low");
    }
    walletPillBtn.hidden = false;
  }
  if (adminHeaderBtn) {
    const isAdmin = isLegacyMember && currentMember.role === "admin";
    adminHeaderBtn.hidden = !isAdmin;
    adminHeaderBtn.setAttribute("aria-pressed", String(tab === "admin"));
  }
}

walletPillBtn?.addEventListener("click", () => {
  if (!currentUser) {
    openAuthModal("Hesabınıza giriş yapın.");
    return;
  }
  if (!isLegacyMember && !isProUser()) {
    openPaywallModal();
    return;
  }
  tab = "karne";
  karneView = "my";
  draw();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
adminHeaderBtn?.addEventListener("click", () => {
  if (!currentUser || !isLegacyMember || currentMember?.role !== "admin") return;
  tab = tab === "admin" ? "races" : "admin";
  draw();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

profileBtn.addEventListener("click", openProfileModal);
profileCloseX.addEventListener("click", () => profileDialog.close("close"));
profileDialog.addEventListener("close", async () => {
  const choice = profileDialog.returnValue;
  profileDialog.returnValue = "";
  if (choice === "logout") await signOut(auth);
});

// Native silme onay diyaloğu
const confirmDialog = document.getElementById("confirm-dialog");
const confirmDesc = document.getElementById("confirm-desc");
confirmDialog.addEventListener("close", async () => {
  const choice = confirmDialog.returnValue;
  confirmDialog.returnValue = "";
  const targetId = pendingDeleteId;
  pendingDeleteId = null;
  if (choice === "delete" && targetId && currentUser) {
    try {
      await deleteDoc(doc(db, "users", currentUser.uid, "coupons", targetId));
      showToast("Kupon silindi.");
    } catch {
      showToast("Kupon silinemedi, tekrar deneyin.");
    }
  }
});

function askDeleteCoupon(coupon) {
  pendingDeleteId = coupon.id;
  confirmDesc.textContent = `“${coupon.title}” (${trDate(coupon.date)}, ${money.format(coupon.cost_tl)} TL) kaydını silmek istiyor musunuz?`;
  confirmDialog.showModal();
}

// ---------------------------------------------------------------- Firestore veri yükleme
async function ensureDayResults(dates) {
  if (!currentUser) return;
  const need = [...new Set(dates.filter((d) => d && /^\d{4}-\d{2}-\d{2}$/.test(d)))];
  if (!need.length) return;
  let changed = false;
  await Promise.allSettled(
    need.map(async (d) => {
      try {
        const snap = await getDoc(doc(db, "days", d));
        if (snap.exists() && snap.data().payload_json) {
          dayResults[d] = JSON.parse(snap.data().payload_json);
          changed = true;
        }
      } catch {}
    })
  );
  if (changed && (tab === "karne" || tab === "builder" || (tab === "admin" && adminView === "karne"))) draw();
  if (changed) updateHeaderControls();
  if (changed && profileDialog.open) renderProfileContent();
}

async function loadFeed() {
  lastFetch = Date.now();
  const feedDocId = isProUser() ? "latest" : "free_latest";
  try {
    let snap = await getDoc(doc(db, "feeds", feedDocId));
    if ((!snap.exists() || !snap.data().payload_json) && feedDocId === "free_latest") {
      failed = false;
      statusEl.textContent = "Günün bülteni henüz yayınlanmadı.";
      draw();
      return;
    }
    if (!snap.exists() || !snap.data().payload_json) {
      failed = false;
      statusEl.textContent = "Günlük veri henüz yüklenmedi.";
      return;
    }
    const fresh = JSON.parse(snap.data().payload_json);
    const prevDate = data?.date;
    if (!data || fresh.generated_at >= data.generated_at || data.date !== fresh.date) {
      data = fresh;
    }
    failed = false;
    if (currentUser && data?.date) ensureDayResults([data.date]);
    if (prevDate !== data?.date || !builder.poolId) initBuilderDefaults();
    tick(true);
  } catch {
    failed = true;
    if (!data) {
      statusEl.textContent = "Veri okunamadı; tekrar denenecek.";
      draw();
    } else {
      updateStatusLine();
    }
  }
}

async function fetchRaceAnalysis(raceId) {
  if (!currentUser || !raceId || unlockedAnalysis[raceId]) return;
  try {
    const snap = await getDoc(doc(db, "race_analysis", raceId));
    if (snap.exists() && snap.data().payload_json) {
      unlockedAnalysis[raceId] = JSON.parse(snap.data().payload_json);
      draw();
    }
  } catch {}
}

function subscribePublicUserAccess(uid) {
  if (unsubEntitlement) unsubEntitlement();
  if (unsubUnlocks) unsubUnlocks();
  if (unsubQuota) unsubQuota();

  unsubEntitlement = onSnapshot(
    doc(db, "entitlements", uid),
    (snap) => {
      const prevPro = isProUser();
      currentEntitlement = snap.exists() ? snap.data() : null;
      updateHeaderControls();
      if (prevPro !== isProUser()) loadFeed();
      else draw();
    },
    () => {}
  );

  unsubUnlocks = onSnapshot(
    query(collection(db, "users", uid, "unlocks"), orderBy("created_at", "desc"), limit(30)),
    (snap) => {
      unlockIds = new Set(snap.docs.map((d) => d.id));
      for (const rid of unlockIds) fetchRaceAnalysis(rid);
      draw();
    },
    () => {}
  );

  unsubQuota = onSnapshot(
    doc(db, "users", uid, "daily_quota", today()),
    (snap) => {
      webUnlocksUsed = Number(snap.data()?.web_unlocks || 0);
      if (unlockDialog?.open && pendingUnlockRace) renderUnlockDialogBody(pendingUnlockRace);
    },
    () => {}
  );
}

function renderUnlockDialogBody(race) {
  if (!unlockBody || !race) return;
  const rem = Math.max(0, 1 - webUnlocksUsed);
  const raceLabel = `${race.city} ${race.no}. koşu (${race.post || "--:--"})`;

  if (!currentUser) {
    unlockBody.replaceChildren(
      el("p", "soft", `${raceLabel} analizini görmek için tek tıkla giriş yapın ve günlük 1 ücretsiz önizleme hakkınızı kullanın.`),
      el("div", "stack",
        btn("Apple / Google ile Giriş Yap", "btn primary", () => {
          unlockDialog.close("auth");
          openAuthModal("Ücretsiz önizleme için giriş yapın.");
        }),
        btn("KENTER Pro’yu İncele", "btn", () => {
          unlockDialog.close("paywall");
          openPaywallModal();
        })
      )
    );
    return;
  }

  if (rem > 0) {
    const claimBtn = btn("Günlük 1 Ücretsiz Önizlemeyi Kullan", "btn primary", async () => {
      claimBtn.disabled = true;
      claimBtn.textContent = "Açılıyor…";
      try {
        const fn = httpsCallable(functions, "claimWebPreview");
        await fn({ raceId: race.id, date: data?.date || today() });
        await fetchRaceAnalysis(race.id);
        unlockDialog.close("unlocked");
        showToast(`${race.city} ${race.no}. koşu analizi açıldı ✓`);
      } catch (err) {
        showToast(err?.message || "Önizleme açılamadı.");
      } finally {
        claimBtn.disabled = false;
      }
    });
    unlockBody.replaceChildren(
      el("p", "soft", `${raceLabel} için Web’deki günlük ${rem}/1 ücretsiz önizleme hakkınızı kullanabilirsiniz.`),
      el("div", "stack",
        claimBtn,
        btn("KENTER Pro — Tüm Koşuları Aç", "btn", () => {
          unlockDialog.close("paywall");
          openPaywallModal();
        })
      )
    );
    return;
  }

  unlockBody.replaceChildren(
    el("p", "soft", `Bugünkü Web önizleme hakkınız (1/1) doldu. Mobil uygulamada (iOS/Android) günde 3 koşuyu ödüllü video reklamla ücretsiz açabilir veya KENTER Pro ile tüm koşuları sınırsız görebilirsiniz.`),
    el("div", "stack",
      btn("KENTER Pro’yu İncele", "btn primary", () => {
        unlockDialog.close("paywall");
        openPaywallModal();
      })
    )
  );
}

function openUnlockModal(race) {
  pendingUnlockRace = race;
  renderUnlockDialogBody(race);
  unlockDialog?.showModal();
}

function subscribeUserCoupons(uid) {
  if (unsubCoupons) unsubCoupons();
  const q = query(collection(db, "users", uid, "coupons"), orderBy("created_at", "desc"), limit(200));
  unsubCoupons = onSnapshot(
    q,
    (snap) => {
      savedCoupons = snap.docs.map((d) => {
        const raw = d.data();
        const ms = raw.created_at?.toMillis ? raw.created_at.toMillis() : null;
        return { id: d.id, ...raw, created_at_ms: ms };
      });
      const missingDates = savedCoupons.map((c) => c.date).filter((d) => d && !dayResults[d]);
      if (data?.date) missingDates.push(data.date);
      ensureDayResults(missingDates);
      if (tab === "karne" || tab === "builder") draw();
      updateHeaderControls();
      if (profileDialog.open) renderProfileContent();
    },
    () => {}
  );
}

function subscribeUserLedger(uid) {
  if (unsubLedger) unsubLedger();
  const q = query(collection(db, "users", uid, "ledger"), orderBy("created_at", "desc"), limit(50));
  unsubLedger = onSnapshot(
    q,
    (snap) => {
      userLedger = snap.docs.map((d) => {
        const raw = d.data();
        const ms = raw.created_at?.toMillis ? raw.created_at.toMillis() : null;
        return { id: d.id, ...raw, created_at_ms: ms };
      });
      if (tab === "karne") draw();
    },
    () => {}
  );
}

function subscribeMemberDoc(uid) {
  if (unsubMemberDoc) unsubMemberDoc();
  unsubMemberDoc = onSnapshot(
    doc(db, "members", uid),
    async (snap) => {
      if (!snap.exists() || snap.data().active !== true) {
        await signOut(auth);
        loginError.textContent = "Bu hesap için erişim yetkisi kaldırıldı.";
        return;
      }
      const prevRole = currentMember?.role;
      currentMember = snap.data();
      const displayName = currentMember.name || currentUser?.email || "";
      profileBtn.textContent = initialsOf(currentMember.name, currentUser?.email);
      profileBtn.title = `Profil · ${displayName}`;
      profileBtn.setAttribute("aria-label", `Profil bilgileri (${displayName})`);
      if (currentMember.role === "admin" && !unsubMembers) {
        subscribeMembers();
      } else if (currentMember.role !== "admin" && unsubMembers) {
        unsubMembers();
        unsubMembers = null;
        membersList = [];
        resetAdminKarne();
        if (tab === "admin") tab = "races";
      }
      if (prevRole !== currentMember.role || tab === "builder" || tab === "karne" || tab === "admin") {
        draw();
      }
      updateHeaderControls();
      if (profileDialog.open) renderProfileContent();
    },
    () => {}
  );
}

function subscribeMembers() {
  if (unsubMembers) unsubMembers();
  const q = query(collection(db, "members"), orderBy("createdAt", "desc"), limit(200));
  unsubMembers = onSnapshot(
    q,
    (snap) => {
      membersList = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
      const viewingGlobal = (tab === "admin" && adminView === "karne") || (tab === "karne" && karneView === "global");
      if (viewingGlobal && !adminKarne.loaded && !adminKarne.loading && membersList.length) {
        loadGlobalKarne();
      } else if (tab === "admin" || (tab === "karne" && karneView === "global")) {
        draw();
      }
    },
    () => {}
  );
}

function stopSession() {
  if (unsubCoupons) { unsubCoupons(); unsubCoupons = null; }
  if (unsubLedger) { unsubLedger(); unsubLedger = null; }
  if (unsubMemberDoc) { unsubMemberDoc(); unsubMemberDoc = null; }
  if (unsubMembers) { unsubMembers(); unsubMembers = null; }
  if (unsubEntitlement) { unsubEntitlement(); unsubEntitlement = null; }
  if (unsubUnlocks) { unsubUnlocks(); unsubUnlocks = null; }
  if (unsubQuota) { unsubQuota(); unsubQuota = null; }
  clearInterval(refreshTimer); refreshTimer = null;
  clearInterval(tickTimer); tickTimer = null;
  currentUser = null;
  currentMember = null;
  isLegacyMember = false;
  currentEntitlement = null;
  hasProClaim = false;
  unlockedAnalysis = {};
  unlockIds = new Set();
  webUnlocksUsed = 0;
  savedCoupons = [];
  userLedger = [];
  membersList = [];
  resetAdminKarne();
  dayResults = {};
  drawnKey = "";
  builder.poolId = "";
  builder.drafts = [];
  if (tab === "admin") tab = "races";
  updateHeaderControls();
  if (profileDialog.open) profileDialog.close("close");
  if (walletDialog.open) walletDialog.close("close");
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    stopSession();
    appEl.hidden = false;
    profileBtn.hidden = true;
    updateHeaderControls();
    await loadFeed();
    refreshTimer = setInterval(loadFeed, REFRESH_MS);
    tickTimer = setInterval(() => tick(false), 1000);
    return;
  }

  try {
    const [mSnap, tokenRes] = await Promise.all([
      getDoc(doc(db, "members", user.uid)).catch(() => null),
      user.getIdTokenResult().catch(() => null),
    ]);
    hasProClaim = tokenRes?.claims?.pro === true;

    if (mSnap && mSnap.exists()) {
      if (mSnap.data().active !== true) {
        await signOut(auth);
        loginError.textContent = "Bu hesap devre dışı bırakılmış.";
        openAuthModal();
        return;
      }
      isLegacyMember = true;
      currentMember = mSnap.data();
      subscribeMemberDoc(user.uid);
      subscribeUserLedger(user.uid);
      if (currentMember.role === "admin") subscribeMembers();
    } else {
      isLegacyMember = false;
      const fallbackName = user.displayName || (user.email ? user.email.split("@")[0] : "Üye");
      currentMember = { name: fallbackName, email: user.email || "", role: "member" };
      const profRef = doc(db, "user_profiles", user.uid);
      const profSnap = await getDoc(profRef).catch(() => null);
      const profPayload = {
        uid: user.uid,
        display_name: fallbackName.slice(0, 80),
        email: String(user.email || "").slice(0, 120),
        updated_at: serverTimestamp(),
      };
      if (!profSnap?.exists()) profPayload.created_at = serverTimestamp();
      setDoc(profRef, profPayload, { merge: true }).catch(() => {});
      subscribePublicUserAccess(user.uid);
    }

    currentUser = user;
    const displayName = currentMember.name || user.displayName || user.email || "Üye";
    profileBtn.textContent = initialsOf(displayName, user.email);
    profileBtn.title = `Profil · ${displayName}`;
    profileBtn.setAttribute("aria-label", `Profil bilgileri (${displayName})`);

    if (authDialog?.open) authDialog.close("signedin");
    appEl.hidden = false;
    profileBtn.hidden = false;
    updateHeaderControls();
    subscribeUserCoupons(user.uid);
    await loadFeed();
    refreshTimer = setInterval(loadFeed, REFRESH_MS);
    tickTimer = setInterval(() => tick(false), 1000);
  } catch {
    await signOut(auth);
    loginError.textContent = "Oturum doğrulanamadı. Tekrar deneyin.";
  }
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && Date.now() - lastFetch > 30000) loadFeed();
});

// ---------------------------------------------------------------- koşu kartları
const agfText = (h) => (h.agf == null ? null : el("span", "soft", `AGF %${Math.round(h.agf)}`));
const badge = (h) => el("span", h.out ? "no out" : "no", String(h.n));

function horseLines(b) {
  const picks = b.picks;
  if (!picks) return [el("div", "horses", el("span", "name", b.desc))];
  const warn = picks.filter((h) => h.out).map((h) => h.n);
  const note = warn.length ? el("div", "warnout", `${warn.join(", ")} numara koşmuyor`) : null;
  if (picks.length === 1) {
    return [el("div", "horses", badge(picks[0]), el("span", "name", picks[0].name || ""), agfText(picks[0])), note];
  }
  const names = picks.map((h) => (h.name ? el("span", h.out ? "out" : "", `${h.n} ${h.name}`) : null)).filter(Boolean);
  return [
    el("div", "horses", ...picks.map(badge)),
    names.length ? el("div", "names", ...names.flatMap((n, i) => (i ? [" · ", n] : [n]))) : null,
    note,
  ];
}

function grouped(list) {
  const by = new Map();
  list.forEach((b) => {
    const key = [b.type || b.desc, (b.picks || []).map((h) => h.n).join("-"), b.res, b.pay].join("|");
    if (!by.has(key)) by.set(key, { ...b, who: [] });
    by.get(key).who.push(b.persona);
  });
  return [...by.values()].sort((x, y) => y.who.length - x.who.length);
}

function bets(title, list, cls, race = null) {
  const filtered = (list || []).filter((b) => b.persona !== "Rastgele Rıza");
  if (!filtered.length) return [];
  const raceOpen = race && data?.date ? !isCouponClosed(data.date, race.post) : false;
  return [
    el("div", `group ${cls}`, title),
    ...grouped(filtered).map((g) => {
      const canPlay = Boolean(race && mapBetTypeForBuilder(g.type) && (g.picks || []).some((h) => !h.out));
      return el(
        "div",
        "bet",
        el("div", "top",
          el("span", "type", (g.type || "") + (g.who.length > 1 ? ` · ${g.who.length} kişi` : "")),
          el("div", "bet-actions",
            mark(g.res, g.pay),
            canPlay && raceOpen
              ? btn("Oyna →", "btn sm", () => transferRaceBetToBuilder(race, g))
              : null
          )
        ),
        ...horseLines(g),
        el("div", "who", g.who.join(", "))
      );
    }),
  ];
}

function renderRunnerProbBars(h) {
  const mPct = h.p != null ? Math.max(0, Math.min(100, Math.round(h.p * 100))) : null;
  const aPct = h.agf != null ? Math.max(0, Math.min(100, Math.round(h.agf))) : null;
  if (mPct == null && aPct == null) return null;
  return el("div", "prob-pair",
    mPct != null ? el("div", "prob-line model",
      el("span", "", `M %${mPct}`),
      el("div", "prob-track", el("div", "prob-fill model", ""))
    ) : null,
    aPct != null ? el("div", "prob-line agf",
      el("span", "", `A %${aPct}`),
      el("div", "prob-track", el("div", "prob-fill", ""))
    ) : null
  );
}

function setProbBarWidths(pairEl, h) {
  if (!pairEl) return;
  const fills = pairEl.querySelectorAll(".prob-fill");
  const mPct = h.p != null ? Math.max(0, Math.min(100, Math.round(h.p * 100))) : null;
  const aPct = h.agf != null ? Math.max(0, Math.min(100, Math.round(h.agf))) : null;
  let idx = 0;
  if (mPct != null && fills[idx]) { fills[idx].style.width = `${mPct}%`; idx++; }
  if (aPct != null && fills[idx]) { fills[idx].style.width = `${aPct}%`; }
}

function renderRaceAnalysisBox(r) {
  const runners = (r.runners || []).filter((h) => !h.out);
  if (!runners.length) return null;
  const byModel = sortRunnersList(runners, "model");
  const fav = byModel[0];
  const bestVal = runners
    .map((h) => ({ h, v: runnerValueInfo(h, r.runners) }))
    .filter((x) => x.v)
    .sort((a, b) => b.v.ratio - a.v.ratio)[0] || null;
  const raceOpen = data?.date ? !isCouponClosed(data.date, r.post) : false;

  if (!fav?.p && !bestVal) return null;

  const box = el("div", bestVal && fav?.p ? "analysis-box two" : "analysis-box");
  if (fav?.p) {
    box.append(
      el("div", "analysis-item",
        el("div", "analysis-k", "KENTER Model Favorisi"),
        el("div", "analysis-v",
          el("span", "", `#${fav.n} ${fav.name || ""}`),
          el("span", "badge accent", `%${Math.round(fav.p * 100)}`)
        ),
        fav.agf != null ? el("div", "soft", `Halk (AGF): %${Math.round(fav.agf)}${fav.g != null ? ` · Ganyan ${money.format(fav.g)}` : ""}`) : null
      )
    );
  }
  if (bestVal) {
    const { h, v } = bestVal;
    box.append(
      el("div", "analysis-item val",
        el("div", "analysis-k", `Değer Adayı · ×${v.ratio}`),
        el("div", "analysis-v",
          el("span", "", `#${h.n} ${h.name || ""}`),
          raceOpen ? btn("Plase →", "mini-pill", () => transferValueOppToBuilder(r, h, "PLASE")) : null
        ),
        el("div", "soft", `Model %${Math.round(v.p * 100)} · Halk %${Math.round(v.agfPct)}`)
      )
    );
  }
  return box;
}

function renderRaceBulten(r) {
  const runners = r.runners || [];
  if (!runners.length) return null;
  const activeCount = runners.filter((h) => !h.out).length;
  const raceOpen = data?.date ? !isCouponClosed(data.date, r.post) : false;
  const sorted = sortRunnersList(runners, bultenSort);

  const rows = sorted.map((h) => {
    const val = runnerValueInfo(h, runners);
    const meta = runnerMetaLine(h);
    const bars = renderRunnerProbBars(h);
    setProbBarWidths(bars, h);
    return el("div", h.out ? "r-row is-out" : "r-row",
      el("div", "r-left",
        badge(h),
        el("div", "r-info",
          el("div", "r-title",
            el("span", h.out ? "r-name out" : "r-name", h.name || `${h.n} numara`),
            h.out ? el("span", "badge danger", "Koşmuyor") : null,
            val ? el("span", "r-val", `★ ×${val.ratio}`) : null
          ),
          meta ? el("div", "r-meta", meta) : null
        )
      ),
      el("div", "r-right",
        bars,
        h.g != null ? el("span", "r-odd", money.format(h.g)) : null,
        val && raceOpen
          ? btn("Plase →", "mini-pill", () => transferValueOppToBuilder(r, h, "PLASE"), {
              title: "Bu değer adayını Kupon Yap’a Plase olarak aktar",
            })
          : null
      )
    );
  });

  const head = el("div", "races-toolbar",
    el("span", "soft", `Bülten (${activeCount} koşan · M: Model, A: Halk)`),
    el("div", "leg-actions",
      btn("Model %", "mini-pill", () => { bultenSort = "model"; draw(); }, { "aria-pressed": bultenSort === "model" }),
      btn("At No", "mini-pill", () => { bultenSort = "no"; draw(); }, { "aria-pressed": bultenSort === "no" })
    )
  );

  return el("div", "bulten-wrap", head, el("div", "runner-list", ...rows));
}

function effectiveRace(r) {
  const extra = r?.id ? unlockedAnalysis[r.id] : null;
  return extra ? { ...r, ...extra, is_unlocked: true } : r;
}

function isRaceUnlocked(r) {
  return isProUser() || Boolean(r?.is_sample || r?.is_unlocked || (r?.id && unlockedAnalysis[r.id]));
}

function renderLockedAnalysisCard(r) {
  return el("div", "locked-wrap",
    el("div", "locked-blur",
      el("div", "analysis-box two",
        el("div", "analysis-item",
          el("div", "analysis-k", "KENTER Model Favorisi"),
          el("div", "analysis-v", el("span", "", "#4 XXXXX (%33)"))
        ),
        el("div", "analysis-item val",
          el("div", "analysis-k", "Değer Adayı"),
          el("div", "analysis-v", el("span", "", "#7 XXXXX (×1.8)"))
        )
      )
    ),
    el("div", "lock-overlay",
      el("b", "", "KENTER Analizi Kilitli"),
      el("span", "soft", "Bülten, AGF ve ganyan açık · Model olasılığı için kilidi açın"),
      btn("Kilidi Aç", "btn sm primary", () => openUnlockModal(r))
    )
  );
}

function raceBody(r) {
  const eff = effectiveRace(r);
  const unlocked = isRaceUnlocked(eff);
  const parts = [];
  if (eff.info) parts.push(el("div", "soft", eff.info));
  if ((eff.result || []).length) {
    parts.push(el("div", "name", `Resmî Sonuç: ${eff.result.join(" - ")}`));
  } else if (!(eff.live || []).length && startMs(eff.post) > Date.now()) {
    parts.push(el("div", "soft", "Canlı oran ve 7 dk kala teyidi koşu öncesi güncellenir."));
  }

  if (unlocked) {
    const analysis = renderRaceAnalysisBox(eff);
    if (analysis) parts.push(analysis);
  } else {
    parts.push(renderLockedAnalysisCard(eff));
  }

  const bulten = renderRaceBulten(eff);
  if (bulten) parts.push(bulten);

  if (unlocked) {
    const betParts = [
      ...bets(eff.star ? "DEĞER · CANLI TAVSİYE" : "CANLI TAVSİYE", eff.live, "live", eff),
      ...bets("SABAH KUPONU", eff.morning, "", eff),
    ];
    if (betParts.length) {
      const betCount = grouped([...(eff.live || []), ...(eff.morning || [])].filter((b) => b.persona !== "Rastgele Rıza")).length;
      parts.push(
        el("details", "sub-details section-wrap",
          el("summary", "", el("span", "", `Sanal Stratejiler ne oynadı? (${betCount})`), el("span", "soft", "Detay")),
          el("div", "sub-body", ...betParts)
        )
      );
    }
  }

  const closed = data?.date ? isCouponClosed(data.date, eff.post) : false;
  parts.push(
    el("div", "race-foot",
      closed
        ? el("span", "soft", "Gişe kapalı")
        : isProUser()
          ? btn("Bu Koşuya Oyna →", "btn sm primary", () => transferRaceBetToBuilder(eff))
          : btn("Kupon Yap (KENTER Pro)", "btn sm", openPaywallModal)
    )
  );
  return parts;
}

function raceChip(r) {
  if (!(r.result || []).length) return timer(r.post, "chip");
  const decided = [...r.live, ...r.morning].filter((b) => b.res === "win" || b.res === "lose");
  const wins = decided.filter((b) => b.res === "win").length;
  return el("span", wins ? "chip done" : "chip", decided.length ? `${wins}/${decided.length} tuttu` : "bitti");
}

function raceCard(r, oppMap = null) {
  const eff = effectiveRace(r);
  const opp = oppMap ? oppMap.get(eff.id) : null;
  const unlocked = isRaceUnlocked(eff);
  const tagEl = eff.is_sample
    ? el("span", "badge accent", "Örnek Açık")
    : eff.is_unlocked
      ? el("span", "badge accent", "Açıldı")
      : eff.star || opp?.confirmed
        ? el("span", "tag-star", "DEĞER")
        : opp
          ? el("span", "tag-star early", "SABAH DEĞER")
          : !unlocked && eff.value_count > 0
            ? el("span", "tag-star early", `${eff.value_count} DEĞER`)
            : null;
  const titleEl = el(
    "span",
    "race-title",
    (eff.live || []).length ? el("span", "dot-live") : null,
    el("span", "", `${eff.post || "--:--"} · ${raceName(eff)}`),
    tagEl
  );
  const d = el("details", "card", el("summary", "", titleEl, raceChip(eff)), el("div", "body", ...raceBody(eff)));
  d.dataset.start = eff.post || "";
  d.open = openRaces.has(eff.id);
  d.addEventListener("toggle", () => (d.open ? openRaces.add(eff.id) : openRaces.delete(eff.id)));
  return d;
}

function renderValueShowcase(opps) {
  const totalSummary = data?.value_summary?.total_count || 0;
  const badgeCount = isProUser() ? opps.length : Math.max(opps.length, totalSummary);
  const head = el("div", "opp-head",
    el("div", "row",
      el("b", "", "Günün Değer Fırsatları"),
      el("span", "tag-star", `${badgeCount} aday`)
    ),
    el("span", "soft", "Model ≥ %8 ve AGF’nin ≥ 1,5 katı · Plase en dengeli seçenek")
  );
  if (!isProUser() && totalSummary > opps.length) {
    return el("section", "card opp-strip",
      head,
      el("div", "row",
        el("span", "soft", `Bugün toplam ${totalSummary} değer fırsatı tespit edildi. Tekil koşuların kilidini açabilir veya KENTER Pro ile hepsini görebilirsiniz.`),
        btn("KENTER Pro’yu İncele", "btn sm primary", openPaywallModal)
      )
    );
  }
  if (!opps.length) {
    return el("section", "card opp-strip",
      head,
      el("p", "soft", "Şu an değer kriterini geçen at yok; canlı oranlar geldikçe (koşuya ~7 dk kala) güncellenir.")
    );
  }
  const ordered = [...opps].sort((a, b) => {
    const aClosed = data?.date ? isCouponClosed(data.date, a.race.post) : false;
    const bClosed = data?.date ? isCouponClosed(data.date, b.race.post) : false;
    if (aClosed !== bClosed) return aClosed ? 1 : -1;
    if (a.confirmed !== b.confirmed) return a.confirmed ? -1 : 1;
    return b.value.ratio - a.value.ratio;
  });
  const items = ordered.map((opp) => {
    const { race: r, runner: h, value: v, confirmed } = opp;
    const closed = data?.date ? isCouponClosed(data.date, r.post) : false;
    const res = r.result || [];
    const hitWin = res.length && Number(res[0]) === Number(h.n);
    const hitPlase = res.length && res.slice(0, 2).map(Number).includes(Number(h.n));
    return el("div", closed ? "opp-item closed" : "opp-item",
      el("div", "top",
        el("span", "name", `${r.post || "--:--"} · ${r.city} ${r.no}. koşu`),
        confirmed
          ? el("span", "tag-star", "CANLI DEĞER")
          : el("span", "tag-star early", "SABAH ADAYI · 7 dk kala teyit")
      ),
      el("div", "opp-horse",
        badge(h),
        el("span", "name", h.name || `${h.n} numara`),
        el("span", "tag-star", `×${v.ratio}`),
        el("span", "badge accent", `Model %${Math.round(v.p * 100)}`),
        el("span", "badge", `AGF %${Math.round(v.agfPct)}`),
        h.g != null ? el("span", "badge", `G ${money.format(h.g)}`) : null
      ),
      closed
        ? el("div", "opp-actions",
            res.length
              ? el("span", hitPlase ? "res win" : "res lose", hitWin ? "✓ 1. geldi (Ganyan + Plase)" : hitPlase ? "✓ İlk 2’de (Plase tuttu)" : `✗ Sonuç: ${res.join(" - ")}`)
              : el("span", "soft", "Gişe kapalı")
          )
        : el("div", "opp-actions",
            btn("Plase Oyna →", "btn sm primary", () => transferValueOppToBuilder(r, h, "PLASE"), {
              title: "Dengeli Derya yaklaşımı: ilk 2’ye girerse tutar",
            }),
            btn("Ganyan →", "btn sm", () => transferValueOppToBuilder(r, h, "GANYAN"))
          )
    );
  });
  return el("section", "card opp-strip", head, el("div", "opp-grid", ...items));
}

// ---------------------------------------------------------------- otomatik altılı / çoklu kuponlar
function couponCard(c, title, isAltili = false) {
  const hits = c.hits || [];
  const grid = el("div", "legs");
  c.legs.forEach((sel, i) => {
    const horses = (c.horses || [])[i] || sel.map((n) => ({ n }));
    const nums = el("b", "", ...horses.flatMap((h, j) => [j ? " - " : "", el("span", h.out ? "out" : "", String(h.n))]));
    const gone = horses.filter((h) => h.out).map((h) => h.n);
    const cell = el(
      "div",
      "",
      nums,
      horses.length === 1 && horses[0].name ? el("span", "soft", ` ${horses[0].name}`) : null,
      gone.length ? el("div", "warnout", `${gone.join(", ")} numara koşmuyor`) : null
    );
    grid.append(
      el("span", "soft", `${c.start + i}. koşu`),
      cell,
      hits[i] == null ? el("span", "") : el("span", hits[i] ? "res win" : "res lose", hits[i] ? "✓" : "✗")
    );
  });
  const decided = hits.filter((h) => h != null);
  const ok = decided.filter(Boolean).length;
  const outcome =
    c.res === "win" ? el("div", "outcome res win", `✓ Tuttu${c.pay != null ? ` · ikramiye ${money.format(c.pay)} TL` : ""}`)
    : c.res === "lose" ? el("div", "outcome res lose", `✗ Tutmadı · ${ok}/${c.legs.length} ayak tuttu`)
    : c.res === "void" ? el("div", "outcome soft", "Sayılmadı")
    : decided.length ? el("div", "outcome soft", `${ok}/${decided.length} ayak tuttu, ${c.legs.length - decided.length} ayak kaldı`)
    : null;
  const hasPool = Boolean(findMatchingPool(c, isAltili));
  const closed = data?.date ? isCouponClosed(data.date, c.post) : false;
  const actions = el("div", "card-actions",
    btn("Kopyala", "btn sm", () => {
      const lines = c.legs.map((sel, i) => `${c.start + i}. koşu: ${sel.join("-")}`);
      copyCouponText(`${c.persona} · ${c.city} ${title}`, lines);
    }),
    hasPool
      ? btn(closed ? "Kurguda İncele" : "Kupon Yap’a Aktar →", closed ? "btn sm" : "btn sm primary", () => transferPoolCouponToBuilder(c, isAltili))
      : null
  );
  const d = el(
    "div",
    "card coupon",
    el("div", "top", el("b", "", c.persona), el("span", "badge", c.city)),
    el("div", "soft", `${title} · ilk ayak ${c.post || "--:--"}`),
    grid,
    outcome,
    actions
  );
  d.dataset.start = c.post || "";
  return d;
}

// ---------------------------------------------------------------- otomatik karne
const KINDS = [["morning", "KUPONLAR"], ["live", "CANLI TAVSİYELER"]];
function scoreBlock(label, s) {
  const net = Math.round(s.ret - s.stake);
  return el(
    "div",
    "bet",
    el("div", "top", el("span", "type", label), s.n ? el("span", net > 0 ? "res win" : net < 0 ? "res lose" : "res", signed(net)) : null),
    s.n ? el("div", "name", `${s.hit}/${s.n} tuttu · isabet %${Math.round((100 * s.hit) / s.n)}`) : null,
    s.n ? el("div", "who", `Yatan ${whole.format(s.stake)} TL · dönen ${whole.format(s.ret)} TL`) : null,
    s.best ? el("div", "who", `En büyük vuruş: ${s.best.label}, ${signed(s.best.net)}`) : null,
    s.wait ? el("div", "who", `${s.wait} bahis sonuç bekliyor`) : null
  );
}

function renderPersonasScorecard() {
  const personas = data.personas_karne || [];
  if (!personas.length) {
    return [
      el("div", "card coupon soft",
        "15 sanal kumarbazın bireysel karneleri bir sonraki veri güncellemesinde yüklenecek."
      ),
    ];
  }

  const daysCount = (data.karne || []).length;
  const active = [];
  const otherOnly = [];
  for (const p of personas) {
    const st = p[personaTrack];
    if (st && (st.n > 0 || st.wait > 0)) active.push({ ...p, st });
    else otherOnly.push(p.persona);
  }

  const sorted = [...active];
  if (personaSort === "net") {
    sorted.sort((a, b) => (b.st.net - a.st.net) || (b.st.n - a.st.n));
  } else if (personaSort === "roi") {
    sorted.sort((a, b) => ((b.st.roi ?? -9999) - (a.st.roi ?? -9999)) || (b.st.n - a.st.n));
  } else if (personaSort === "hit") {
    const rate = (x) => (x.st.n ? x.st.hit / x.st.n : -1);
    sorted.sort((a, b) => (rate(b) - rate(a)) || (b.st.n - a.st.n));
  }

  const winners = active.filter((p) => p.st.n > 0 && p.st.net > 0).length;
  const losers = active.filter((p) => p.st.n > 0 && p.st.net < 0).length;
  const totalBets = active.reduce((acc, p) => acc + p.st.n, 0);

  const out = [];
  out.push(
    el("div", "card coupon",
      el("div", "top",
        el("h2", "", `Sanal Kumarbaz Karneleri${daysCount ? ` · ${daysCount} gün` : ""}`),
        el("span", "badge accent", `${active.length} strateji`)
      ),
      el("p", "soft",
        "Aynı yarış günlerinde sabit kurallarla otomatik oynayan 15 sanal oyuncunun karnesidir. " +
        "Stratejileri (ör. Değerci, Plase, Altılı, Rastgele kontrol grubu) kıyaslamak için fikir verir; " +
        "kısa sürede yüksek artı/eksi tek bir büyük ikramiyeden kaynaklanabilir, bahis sayısı ve ROI birlikte okunmalıdır."
      ),
      el("div", "karne-toolbar",
        el("div", "seg-switch",
          btn("Sabah Kuponları", "", () => { personaTrack = "morning"; draw(); }, { "aria-pressed": personaTrack === "morning" }),
          btn("Canlı Tavsiyeler", "", () => { personaTrack = "live"; draw(); }, { "aria-pressed": personaTrack === "live" })
        ),
        el("div", "pill-row",
          ...[
            ["net", "Net TL"],
            ["roi", "Kâr %"],
            ["hit", "İsabet %"],
            ["default", "Sıra"],
          ].map(([k, lbl]) =>
            btn(lbl, "pill", () => { personaSort = k; draw(); }, { "aria-pressed": personaSort === k })
          )
        )
      ),
      el("div", "soft",
        totalBets
          ? `${totalBets} sonuçlanan bahis · ${winners} strateji artıda, ${losers} ekside`
          : "Bu kategoride henüz sonuçlanan bahis yok."
      )
    )
  );

  if (sorted.length) {
    const cards = sorted.map((p) => {
      const s = p.st;
      const hitPct = s.n ? `%${Math.round((100 * s.hit) / s.n)}` : "—";
      const roiTxt = s.roi == null ? "—" : `${s.roi > 0 ? "+" : ""}${s.roi.toFixed(1)}%`;
      const netCls = s.n ? (s.net > 0 ? "res win" : s.net < 0 ? "res lose" : "res") : "soft";
      const roiCls = s.roi == null ? "" : (s.roi > 0 ? "res win" : s.roi < 0 ? "res lose" : "");
      return el("div", "card coupon",
        el("div", "top",
          el("div", "row",
            el("b", "", p.persona),
            p.bet ? el("span", "badge", p.bet) : null,
            p.martingale ? el("span", "badge warn", "Katlama riski") : null
          ),
          el("span", netCls, s.n ? signed(s.net) : `${s.wait} bekliyor`)
        ),
        p.rule ? el("div", "soft", p.rule) : null,
        el("div", "persona-stats",
          el("div", "persona-stat",
            el("div", "k", "Bahis"),
            el("div", "v", s.n ? `${s.hit}/${s.n}` : "0")
          ),
          el("div", "persona-stat",
            el("div", "k", "İsabet"),
            el("div", "v", hitPct)
          ),
          el("div", "persona-stat",
            el("div", "k", "Yatan / Dönen"),
            el("div", "v", s.n ? `${whole.format(s.stake)} / ${whole.format(s.ret)}` : "—")
          ),
          el("div", "persona-stat",
            el("div", "k", "Kâr % (ROI)"),
            el("div", `v ${roiCls}`, roiTxt)
          )
        ),
        s.wait ? el("div", "who", `${s.wait} bahis sonuç bekliyor`) : null
      );
    });
    out.push(el("div", "section-wrap grid-2", ...cards));
  } else {
    out.push(el("div", "section-wrap card coupon soft", "Bu kategoride kayıtlı sanal kumarbaz bahsi henüz yok."));
  }

  if (otherOnly.length) {
    out.push(
      el("div", "section-wrap soft",
        `${personaTrack === "live" ? "Yalnız sabah kuponlarında oynayanlar" : "Bu kategoride henüz bahsi olmayanlar"}: ${otherOnly.join(", ")}.`
      )
    );
  }
  return out;
}

function autoScorecard() {
  const days = data.karne || [];
  const hasPersonas = Boolean((data.personas_karne || []).length);
  const isAdmin = currentMember?.role === "admin";
  if (!isAdmin && karneView === "global") karneView = "my";
  const out = [];

  out.push(
    el("div", "seg-switch",
      btn(savedCoupons.length ? `Kuponlarım (${savedCoupons.length})` : "Kuponlarım", "", () => { karneView = "my"; draw(); }, { "aria-pressed": karneView === "my" }),
      btn(hasPersonas ? `Sanal Stratejiler (${data.personas_karne.length})` : "Sanal Stratejiler", "", () => { karneView = "personas"; draw(); }, { "aria-pressed": karneView === "personas" }),
      btn(days.length ? `Gün Gün Sistem (${days.length})` : "Gün Gün Sistem", "", () => { karneView = "days"; draw(); }, { "aria-pressed": karneView === "days" }),
      isAdmin
        ? btn("Global Karne", "", () => {
            karneView = "global";
            if (!adminKarne.loaded && !adminKarne.loading) loadGlobalKarne();
            else draw();
          }, { "aria-pressed": karneView === "global" })
        : null
    )
  );

  if (karneView === "my") {
    out.push(...renderMyCouponsTab());
    return out;
  }

  if (karneView === "global" && isAdmin) {
    out.push(...renderAdminGlobalKarne());
    return out;
  }

  if (karneView === "personas") {
    out.push(...renderPersonasScorecard());
    return out;
  }

  if (!days.length) {
    out.push(el("div", "card coupon soft", "Karne henüz hazır değil."));
    return out;
  }
  const total = {};
  days.forEach((d) =>
    KINDS.forEach(([k]) => {
      if (!d[k]) return;
      total[k] = total[k] || { n: 0, hit: 0, stake: 0, ret: 0 };
      ["n", "hit", "stake", "ret"].forEach((f) => { total[k][f] += d[k][f]; });
    })
  );
  if (days.length > 1) {
    const summaryCols = KINDS.filter(([k]) => total[k]).map(([k, lbl]) => {
      const s = total[k];
      const net = Math.round(s.ret - s.stake);
      return el("div", "kpi-tile",
        el("div", "kpi-label", lbl),
        el("div", `kpi-val ${net > 0 ? "res win" : net < 0 ? "res lose" : ""}`, signed(net)),
        el("div", "soft", `${s.hit}/${s.n} tuttu (%${Math.round((100 * s.hit) / s.n)})`),
        el("div", "soft", `Yatan ${whole.format(s.stake)} · dönen ${whole.format(s.ret)} TL`)
      );
    });
    out.push(
      el("div", "card coupon",
        el("h2", "", `Otomatik Sistem Toplam · ${days.length} gün`),
        el("p", "soft", "15 sanal kumarbazın otomatik takip karnesidir; kendi kayıtlarınız Kuponlarım sekmesindedir."),
        el("div", "grid-2", ...summaryCols)
      )
    );
  }
  const dayCards = days.map((d) =>
    el("div", "card coupon", el("b", "", trDate(d.date)), ...KINDS.filter(([k]) => d[k]).map(([k, lbl]) => scoreBlock(lbl, d[k])))
  );
  out.push(el("div", "section-wrap grid-2", ...dayCards));
  out.push(el("div", "soft", "Otomatik Sanal Bayi karnesidir (kişisel kuponlarınız buraya karışmaz). Tutarlar sanal TL."));
  return out;
}

// ---------------------------------------------------------------- Kupon Yap (Bütçe & Elle Kurucu)
function initBuilderDefaults() {
  const pools = availablePools();
  if (pools.length) {
    const firstOpen = pools.find((p) => !isCouponClosed(data?.date, p.post)) || pools[0];
    const chosen = pools.find((p) => p.id === builder.poolId) || firstOpen;
    builder.poolId = chosen.id;
    builder.baseUnitTl = chosen.unit_tl || 1.25;
    builder.misli = 1;
    builder.unitTl = builder.baseUnitTl;
    builder.lockedLegs = {};
    recalcDrafts();
  } else {
    builder.poolId = "";
    builder.drafts = [];
    builder.lockedLegs = {};
  }
  const races = data?.races || [];
  if (races.length && !races.some((r) => r.id === builder.singleRaceId)) {
    const firstOpenRace = races.find((r) => !isCouponClosed(data?.date, r.post)) || races[0];
    builder.singleRaceId = firstOpenRace.id;
    builder.singleSelected = [];
    builder.singleSelected2 = [];
  }
}

function currentPool() {
  return availablePools().find((p) => p.id === builder.poolId) || null;
}

function poolLegsRunners(pool) {
  const rMap = racesById();
  return pool.race_ids.map((rid) => (rMap.get(rid)?.runners || []));
}

function lockedLegsArray(nLegs) {
  let any = false;
  const arr = [];
  for (let i = 0; i < nLegs; i++) {
    const lk = builder.lockedLegs[i];
    if (lk && Array.isArray(lk.horses) && lk.horses.length) {
      arr.push({ horses: lk.horses });
      any = true;
    } else {
      arr.push(null);
    }
  }
  return any ? arr : null;
}

function recalcDrafts() {
  const pool = currentPool();
  if (!pool) {
    builder.drafts = [];
    return;
  }
  const legsRunners = poolLegsRunners(pool);
  const plan = generateCouponPlan(legsRunners, {
    mode: builder.planMode,
    budgetTl: builder.budgetTl,
    unitTl: builder.unitTl,
    strategy: builder.strategy,
    lockedLegs: lockedLegsArray(legsRunners.length),
  });
  builder.drafts = plan.map((d, idx) => ({
    ...d,
    note: "",
    customLabel: d.label,
    isManual: false,
    key: `${pool.id}_${idx}_${Date.now()}`,
  }));
}

function toggleLegBanko(draftIdx, legIdx) {
  const pool = currentPool();
  if (!pool) return;
  const curLock = builder.lockedLegs[legIdx];
  if (curLock && curLock.kind === "banko") {
    delete builder.lockedLegs[legIdx];
    recalcDrafts();
    draw();
    return;
  }
  const runners = (poolLegsRunners(pool)[legIdx] || []).filter((h) => !h.out);
  if (!runners.length) return;
  const draft = builder.drafts[draftIdx];
  const sel = (draft?.selected?.[legIdx] || []).filter((n) => runners.some((h) => h.n === n));
  let pick = null;
  if (sel.length === 1) {
    pick = sel[0];
  } else {
    const poolCandidates = sel.length ? runners.filter((h) => sel.includes(h.n)) : runners;
    const best = sortRunnersList(poolCandidates, "model")[0];
    pick = best ? best.n : runners[0].n;
  }
  builder.lockedLegs[legIdx] = { kind: "banko", horses: [pick] };
  recalcDrafts();
  draw();
}

function toggleLegHepsi(legIdx) {
  const pool = currentPool();
  if (!pool) return;
  const curLock = builder.lockedLegs[legIdx];
  if (curLock && curLock.kind === "hepsi") {
    delete builder.lockedLegs[legIdx];
    recalcDrafts();
    draw();
    return;
  }
  const activeNos = (poolLegsRunners(pool)[legIdx] || []).filter((h) => !h.out).map((h) => h.n).sort((a, b) => a - b);
  if (!activeNos.length) return;
  builder.lockedLegs[legIdx] = { kind: "hepsi", horses: activeNos };
  recalcDrafts();
  draw();
}

function toggleDraftHorse(draftIdx, legIdx, horseNo) {
  const pool = currentPool();
  const draft = builder.drafts[draftIdx];
  if (!pool || !draft) return;
  const cur = new Set(draft.selected[legIdx] || []);
  if (cur.has(horseNo)) {
    if (cur.size <= 1) return;
    cur.delete(horseNo);
  } else {
    cur.add(horseNo);
  }
  const nextSel = [...cur].sort((a, b) => a - b);
  draft.selected[legIdx] = nextSel;
  // Kullanıcı elle değiştirdiğinde eğer o ayak banko/hepsi kilitliyse kilidi uyumlu tut veya kaldır
  if (builder.lockedLegs[legIdx]) {
    if (nextSel.length === 1) builder.lockedLegs[legIdx] = { kind: "banko", horses: nextSel };
    else delete builder.lockedLegs[legIdx];
  }
  draft.k = draft.selected.map((s) => s.length);
  draft.combos = draft.k.reduce((a, b) => a * b, 1);
  draft.cost = Math.round(draft.combos * builder.unitTl * 100) / 100;
  draft.hitProb = computeHitProb(poolLegsRunners(pool), draft.selected, pool.kind === "p7");
  draft.strategy = "manual";
  draft.isManual = true;
  draw();
}

async function saveDraftToFirestore(draft, pool, skipAffordCheck = false) {
  if (!currentUser || !data || !pool || !draft.selected?.length) return false;
  if (isCouponClosed(data.date, pool.post)) {
    showToast(`Gişe kapandı: ilk ayak (${pool.post}) başladı, bu oyuna kupon kaydedilemez.`);
    return false;
  }
  const cost = Math.round(Number(draft.cost) * 100) / 100;
  if (!skipAffordCheck) {
    const aff = checkCouponAffordability(myWalletStatus(), cost);
    if (!aff.ok) {
      showToast(aff.reason);
      return false;
    }
  }
  const rMap = racesById();
  const legsMaps = pool.race_ids.map((rid, i) => ({
    race_id: rid,
    no: Number(rMap.get(rid)?.no || pool.start + i),
    horses: (draft.selected[i] || []).map(Number),
  }));
  const firstPost = /^([01]\d|2[0-3]):[0-5]\d$/.test(pool.post || "") ? pool.post : "";
  const misliTag = builder.misli > 1 ? ` · ${builder.misli}x Misli` : "";
  const title = `${pool.city} ${pool.name}${misliTag} · ${whole.format(Math.round(cost))} TL`.slice(0, 120);
  const payload = {
    uid: currentUser.uid,
    date: String(data.date),
    kind: pool.kind,
    title,
    note: String(draft.note || "").trim().slice(0, 200),
    city: String(pool.city).slice(0, 40),
    bet_name: String(pool.bet_name || pool.name).slice(0, 40),
    strategy: draft.isManual ? "manual" : draft.strategy,
    first_post: firstPost,
    race_ids: pool.race_ids.slice(0, 7),
    legs: legsMaps,
    combos: Math.max(1, Math.min(100000, Math.round(draft.combos))),
    unit_tl: Number(builder.unitTl),
    cost_tl: cost,
    hit_prob: draft.hitProb == null ? null : Math.max(0, Math.min(1, Number(draft.hitProb.toFixed(4)))),
    created_at: serverTimestamp(),
  };
  await addDoc(collection(db, "users", currentUser.uid, "coupons"), payload);
  return true;
}

async function saveSingleToFirestore() {
  if (!currentUser || !data) return;
  const r = racesById().get(builder.singleRaceId);
  if (!r) return;
  if (isCouponClosed(data.date, r.post)) {
    showToast(`Gişe kapandı: ${r.city} ${r.no}. koşu (${r.post}) başladı, yeni bahis kaydedilemez.`);
    return;
  }
  const bt = builder.singleBet;
  const stake = Math.max(1, Math.min(500000, Number(builder.singleStake) || 50));
  const aff = checkCouponAffordability(myWalletStatus(), stake);
  if (!aff.ok) {
    showToast(aff.reason);
    return;
  }

  let raceIds = [r.id];
  let legs = [];
  let combos = 1;
  let title = "";
  const firstPost = /^([01]\d|2[0-3]):[0-5]\d$/.test(r.post || "") ? r.post : "";

  if (bt === "ÇİFTE") {
    const r2 = nextCityRace(r);
    if (!r2) {
      showToast("Son koşuda Çifte oynanamaz; bir önceki koşuyu seçin.");
      return;
    }
    if (!builder.singleSelected.length || !builder.singleSelected2.length) {
      showToast("ÇİFTE için hem 1. hem 2. ayaktan en az 1 at seçin.");
      return;
    }
    const sel1 = [...new Set(builder.singleSelected.map(Number))];
    const sel2 = [...new Set(builder.singleSelected2.map(Number))];
    combos = Math.max(1, sel1.length * sel2.length);
    raceIds = [r.id, r2.id];
    legs = [
      { race_id: r.id, no: Number(r.no), horses: sel1 },
      { race_id: r2.id, no: Number(r2.no), horses: sel2 },
    ];
    title = `${r.city} ${r.no}-${r2.no}. koşu ÇİFTE (${sel1.join(",")}/${sel2.join(",")}) · ${whole.format(Math.round(stake))} TL`.slice(0, 120);
  } else {
    const needMin = (bt === "ÜÇLÜ BAHİS" || bt === "SIRALI ÜÇLÜ") ? 3 : (bt === "İKİLİ" || bt === "SIRALI İKİLİ") ? 2 : 1;
    if (builder.singleSelected.length < needMin) {
      showToast(`${bt} için en az ${needMin} at seçin.`);
      return;
    }
    const horses = (bt === "ÜÇLÜ BAHİS" || bt === "SIRALI ÜÇLÜ")
      ? builder.singleSelected.slice(0, 3)
      : (bt === "İKİLİ" || bt === "SIRALI İKİLİ")
        ? builder.singleSelected.slice(0, 2)
        : builder.singleSelected.slice();
    combos = bt === "ÜÇLÜ BAHİS" ? 6 : (bt === "İKİLİ" || bt === "SIRALI İKİLİ" || bt === "SIRALI ÜÇLÜ") ? 1 : horses.length;
    legs = [{ race_id: r.id, no: Number(r.no), horses: horses.map(Number) }];
    title = `${r.city} ${r.no}. koşu ${bt} (${horses.join("-")}) · ${whole.format(Math.round(stake))} TL`.slice(0, 120);
  }

  const payload = {
    uid: currentUser.uid,
    date: String(data.date),
    kind: "single",
    title,
    note: String(builder.singleNote || "").trim().slice(0, 200),
    city: String(r.city).slice(0, 40),
    bet_name: bt,
    strategy: "manual",
    first_post: firstPost,
    race_ids: raceIds,
    legs,
    combos,
    unit_tl: Math.round((stake / combos) * 100) / 100,
    cost_tl: Math.round(stake * 100) / 100,
    hit_prob: null,
    created_at: serverTimestamp(),
  };
  builder.savingIdx = "single";
  draw();
  try {
    await addDoc(collection(db, "users", currentUser.uid, "coupons"), payload);
    builder.singleSelected = [];
    builder.singleSelected2 = [];
    builder.singleNote = "";
    showToast("Tekil bahis kaydedildi ✓", { label: "Kuponlarım’da Gör", onClick: () => { tab = "karne"; karneView = "my"; draw(); } });
  } catch {
    showToast("Kayıt sırasında hata oluştu. Tekrar deneyin.");
  } finally {
    builder.savingIdx = null;
    draw();
  }
}

const mkLabel = (forId, txt) => { const l = el("label", "", txt); if (forId) l.htmlFor = forId; return l; };

const PLAN_HINTS = {
  single: "Verdiğiniz bütçeyle en yüksek tutturma olasılıklı tek kupon üretir.",
  multi2: "Bütçeyi 2 kupona böler: Ana kupon + tek ayakları sigortalayan 2. kupon.",
  multi3: "Bütçeyi 3 kupona böler: Ana kupon + Sigorta kuponu + Sürpriz/Değer kuponu.",
  tiers: "Aynı oyun için 200 TL, 300 TL ve 500 TL kademelerini yan yana üretir.",
};

function renderBuilderLimitNotice(wallet) {
  if (!wallet) return null;
  if (!wallet.unlimited && wallet.balance <= 0) {
    return el("div", "limit-alert", `Sanal kasanız tükendi (${money.format(wallet.balance)} TL). Yeni kupon için yöneticiyle görüşebilirsiniz.`);
  }
  for (const [k, lbl] of PERIOD_KEYS) {
    const lim = wallet.limits?.[k];
    if (lim == null) continue;
    const rem = wallet.remaining?.[k] ?? 0;
    if (rem <= 0) {
      return el("div", "limit-alert", `${lbl} harcama limitiniz doldu (${whole.format(lim)} TL).`);
    }
  }
  return null;
}

function renderBuilderRunnerRow(h, runners, { active, orderedIdx = -1, onToggle }) {
  const val = runnerValueInfo(h, runners);
  const bars = renderRunnerProbBars(h);
  setProbBarWidths(bars, h);
  const shortMeta = [h.jk, h.kg != null ? `${String(h.kg).replace(".", ",")} kg` : ""].filter(Boolean).join(" · ");
  const numLabel = active && orderedIdx >= 0 ? `${orderedIdx + 1}. #${h.n}` : String(h.n);

  return btn(
    [
      el("div", "r-left",
        el("span", "r-check", active ? "✓" : ""),
        el("span", h.out ? "no out" : "no", numLabel),
        el("div", "r-info",
          el("div", "r-title",
            el("span", h.out ? "r-name out" : "r-name", h.name || `${h.n} numara`),
            val ? el("span", "r-val", `★ ×${val.ratio}`) : null
          ),
          shortMeta ? el("div", "r-meta", shortMeta) : null
        )
      ),
      el("div", "r-right",
        bars,
        h.g != null ? el("span", "r-odd", money.format(h.g)) : null
      ),
    ],
    h.out ? "r-row is-out" : "r-row",
    onToggle,
    { "aria-pressed": active, disabled: h.out, title: runnerTooltip(h, val) }
  );
}

function renderBuilderTab() {
  const parts = [];
  const tEl = renderToast();
  if (tEl) parts.push(tEl);

  const wallet = myWalletStatus();
  const limNotice = renderBuilderLimitNotice(wallet);
  if (limNotice) parts.push(limNotice);

  parts.push(
    el("div", "seg-switch",
      btn("Altılı & Çoklu Kupon", "", () => { builder.mode = "multi"; draw(); }, { "aria-pressed": builder.mode === "multi" }),
      btn("Tekil Koşu Bahsi", "", () => { builder.mode = "single"; draw(); }, { "aria-pressed": builder.mode === "single" })
    )
  );

  if (builder.mode === "single") {
    parts.push(...renderSingleBuilder(wallet));
    return parts;
  }

  const pools = availablePools();
  if (!pools.length) {
    parts.push(el("div", "card coupon soft", "Bugün için henüz Altılı veya Çoklu havuzu yüklenmedi. Tekil Koşu sekmesinden seçim yapabilirsiniz."));
    return parts;
  }
  const pool = currentPool() || pools[0];
  const rMap = racesById();
  const poolClosed = isCouponClosed(data.date, pool.post);

  const poolSelect = el("select", "input");
  poolSelect.id = "b-pool";
  poolSelect.name = "pool";
  for (const p of pools) {
    const pClosed = isCouponClosed(data.date, p.post);
    const opt = el("option", "", `${p.city} · ${p.name} (${p.start}-${p.end}. koşu, ${p.post || "--:--"})${pClosed ? " · [Kapalı]" : ""}`);
    opt.value = p.id;
    opt.selected = p.id === pool.id;
    poolSelect.append(opt);
  }
  poolSelect.addEventListener("change", () => {
    builder.poolId = poolSelect.value;
    const np = currentPool();
    builder.baseUnitTl = np?.unit_tl || 1.25;
    builder.misli = 1;
    builder.unitTl = builder.baseUnitTl;
    builder.lockedLegs = {};
    recalcDrafts();
    draw();
  });

  const budgetInput = el("input", "input");
  budgetInput.type = "text";
  budgetInput.inputMode = "numeric";
  budgetInput.id = "b-budget";
  budgetInput.value = String(builder.budgetTl);
  budgetInput.addEventListener("change", () => {
    builder.budgetTl = Math.max(10, Math.min(50000, Math.round(parsePositiveNum(budgetInput.value, builder.budgetTl))));
    recalcDrafts();
    draw();
  });

  const unitInput = el("input", "input");
  unitInput.type = "text";
  unitInput.inputMode = "decimal";
  unitInput.id = "b-unit";
  unitInput.value = String(builder.unitTl);
  unitInput.addEventListener("change", () => {
    builder.unitTl = Math.max(0.25, Math.min(500, parsePositiveNum(unitInput.value, builder.unitTl)));
    builder.misli = Math.max(1, Math.round((builder.unitTl / (builder.baseUnitTl || 1.25)) * 100) / 100);
    recalcDrafts();
    draw();
  });

  const batchTotal = builder.drafts.reduce((acc, d) => acc + Number(d.cost || 0), 0);
  const batchAff = builder.drafts.length > 1 ? checkCouponAffordability(wallet, batchTotal) : { ok: true, reason: "" };

  const lockedEntries = Object.entries(builder.lockedLegs);
  const lockedSummary = lockedEntries.length
    ? lockedEntries
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([idx, lk]) => `${Number(idx) + 1}. ayak ${lk.kind === "hepsi" ? "Hepsi" : `Banko (#${lk.horses[0]})`}`)
        .join(" · ")
    : "";

  const advancedOpen = builder.planMode !== "single" || Math.abs(builder.unitTl - (builder.baseUnitTl || 1.25)) > 0.01;
  const advancedDetails = el("details", "sub-details",
    el("summary", "",
      el("span", "", "Gelişmiş · Çoklu Mod & Birim"),
      el("span", "soft", builder.planMode === "single" ? "1 Kupon" : builder.planMode === "tiers" ? "200/300/500" : `${builder.drafts.length} Farklı`)
    ),
    el("div", "sub-body",
      el("div", "field",
        el("label", "", "Kupon sayısı / mod"),
        el("div", "pill-row",
          ...[
            ["single", "1 Kupon"],
            ["multi2", "2 Farklı"],
            ["multi3", "3 Farklı"],
            ["tiers", "200 / 300 / 500"],
          ].map(([k, lbl]) =>
            btn(lbl, "pill", () => { builder.planMode = k; recalcDrafts(); draw(); }, { "aria-pressed": builder.planMode === k })
          )
        ),
        el("div", "hint-line", PLAN_HINTS[builder.planMode] || "")
      ),
      el("div", "field", mkLabel("b-unit", "Birim bilet (TL)"), unitInput)
    )
  );
  if (advancedOpen) advancedDetails.open = true;

  const settingsCard = el(
    "div",
    "card coupon sticky-col",
    el("h2", "", "Kupon Ayarları"),
    el("div", "field", mkLabel("b-pool", "Oyun / Hipodrom"), poolSelect),
    builder.planMode !== "tiers" ? el("div", "field",
      el("label", "", builder.planMode === "single" ? "Bütçe (TL)" : "Toplam bütçe (TL)"),
      el("div", "pill-row",
        ...[100, 200, 300, 500, 1000].map((v) =>
          btn(`${v} TL`, "pill", () => { builder.budgetTl = v; recalcDrafts(); draw(); }, { "aria-pressed": builder.budgetTl === v })
        )
      ),
      el("div", "field", mkLabel("b-budget", "Özel tutar (TL)"), budgetInput)
    ) : null,
    el("div", "field",
      el("label", "", "Misli"),
      el("div", "pill-row",
        ...[1, 2, 5, 10].map((m) =>
          btn(`${m}x`, "pill", () => {
            builder.misli = m;
            builder.unitTl = Math.round((builder.baseUnitTl || 1.25) * m * 100) / 100;
            recalcDrafts();
            draw();
          }, { "aria-pressed": builder.misli === m })
        )
      )
    ),
    (builder.planMode === "single" || builder.planMode === "tiers") ? el("div", "field",
      el("label", "", "Otomatik strateji"),
      el("div", "pill-row",
        ...[
          ["model", "KENTER Modeli"],
          ["surpriz", "Sürpriz / Değer"],
          ["agf", "Halk (AGF)"],
        ].map(([k, lbl]) =>
          btn(lbl, "pill", () => { builder.strategy = k; recalcDrafts(); draw(); }, { "aria-pressed": builder.strategy === k })
        )
      )
    ) : null,
    advancedDetails,
    lockedSummary ? el("div", "summary-bar",
      el("span", "", `Kilitli: ${lockedSummary}`),
      btn("Kilitleri Aç", "mini-pill", () => { builder.lockedLegs = {}; recalcDrafts(); draw(); })
    ) : null,
    el("div", "row",
      btn("Yeniden Hesapla", "btn", () => { recalcDrafts(); draw(); }),
      builder.drafts.length > 1 ? btn(
        builder.savingIdx === "all" ? "Kaydediliyor…" : `Tümünü Kaydet (${builder.drafts.length})`,
        "btn primary",
        async () => {
          if (isCouponClosed(data.date, pool.post)) {
            showToast(`Gişe kapandı: ilk ayak (${pool.post}) başladı.`);
            return;
          }
          const check = checkCouponAffordability(myWalletStatus(), batchTotal);
          if (!check.ok) { showToast(check.reason); return; }
          builder.savingIdx = "all";
          draw();
          try {
            for (const d of builder.drafts) await saveDraftToFirestore(d, pool, true);
            showToast(`${builder.drafts.length} kupon kaydedildi ✓`, { label: "Kuponlarım’da Gör", onClick: () => { tab = "karne"; karneView = "my"; draw(); } });
          } catch {
            showToast("Kayıt sırasında hata oluştu. Tekrar deneyin.");
          } finally {
            builder.savingIdx = null;
            draw();
          }
        },
        { disabled: builder.savingIdx !== null || !batchAff.ok || poolClosed }
      ) : null
    ),
    poolClosed ? el("div", "limit-alert", `Gişe kapandı: ilk ayak (${pool.post || "--:--"}) başladı, bu havuza yeni kupon kaydedilemez. Kurgu yapıp kopyalayabilirsiniz.`) : null,
    !poolClosed && !batchAff.ok ? el("div", "limit-alert", `Toplu kayıt (${money.format(batchTotal)} TL): ${batchAff.reason}`) : null
  );

  const rightCol = el("div", "stack");
  if (builder.drafts.some((d) => d.fallbackAgf)) {
    rightCol.append(el("div", "banner", "Bazı ayaklarda V10 sabah tahmini henüz oluşmadığı için geçici olarak AGF payları kullanılıyor."));
  }

  builder.drafts.forEach((draft, dIdx) => {
    const kExpr = (draft.k || []).join("×");
    const probTxt = draft.hitProb != null ? `%${(draft.hitProb * 100).toFixed(1)}` : "—";
    const noteInput = el("input", "input");
    noteInput.type = "text";
    noteInput.maxLength = 200;
    noteInput.placeholder = "İsteğe bağlı not (ör. Ana kupon, kendi eklemem)";
    noteInput.value = draft.note || "";
    noteInput.addEventListener("input", () => { draft.note = noteInput.value; });

    const legEls = pool.race_ids.map((rid, legIdx) => {
      const r = rMap.get(rid);
      const runners = r?.runners || [];
      const selSet = new Set(draft.selected[legIdx] || []);
      const lk = builder.lockedLegs[legIdx];
      const sortedRunners = sortRunnersList(runners, builder.sortBy);
      const pills = sortedRunners.map((h) =>
        renderBuilderRunnerRow(h, runners, {
          active: selSet.has(h.n),
          onToggle: () => toggleDraftHorse(dIdx, legIdx, h.n),
        })
      );
      const countLabel = lk?.kind === "banko" ? "Banko" : lk?.kind === "hepsi" ? `Hepsi (${selSet.size})` : `${selSet.size} at`;
      return el(
        "div",
        "leg-box",
        el("div", "leg-head",
          el("div", "row",
            el("b", "", `${r?.no || pool.start + legIdx}. koşu · ${r?.post || "--:--"}`),
            el("span", lk ? "badge accent" : "soft", countLabel)
          ),
          el("div", "leg-actions",
            btn("Tek", "mini-pill", () => toggleLegBanko(dIdx, legIdx), {
              "aria-pressed": lk?.kind === "banko",
              title: "Bu ayağı Banko (Tek) kilitle, kalan bütçeyi diğer ayaklara dağıt",
            }),
            btn("Hepsi (H)", "mini-pill", () => toggleLegHepsi(legIdx), {
              "aria-pressed": lk?.kind === "hepsi",
              title: "Bu ayaktaki tüm koşan atları seç ve kilitle",
            })
          )
        ),
        el("div", "runner-list cols-2", ...pills)
      );
    });

    const draftAff = checkCouponAffordability(wallet, draft.cost);
    rightCol.append(
      el("div", "card coupon",
        el("div", "top",
          el("div", "row",
            el("b", "", draft.customLabel || `${pool.city} ${pool.name}`),
            el("span", "badge accent", strategyLabel(draft.isManual ? "manual" : draft.strategy)),
            builder.misli > 1 ? el("span", "badge warn", `${builder.misli}x Misli`) : null
          ),
          el("div", "leg-actions",
            btn("At No", "mini-pill", () => { builder.sortBy = "no"; draw(); }, { "aria-pressed": builder.sortBy === "no" }),
            btn("Model %", "mini-pill", () => { builder.sortBy = "model"; draw(); }, { "aria-pressed": builder.sortBy === "model" })
          )
        ),
        el("div", "summary-bar",
          el("span", "", `${kExpr} = ${whole.format(draft.combos)} komb.`),
          el("b", "", `${money.format(draft.cost)} TL`),
          el("span", "", `Tahmini tutma: ${probTxt}`)
        ),
        el("div", "hint-line", "M%: model ihtimali · A%: halk (AGF) · ×1.5+ sarı rozet: piyasanın gözden kaçırdığı sürpriz/değer adayı · Tek / Hepsi seçince kalan bütçe otomatik dağıtılır."),
        ...legEls,
        el("div", "draft-footer",
          el("div", "field", el("label", "", "Not / etiket"), noteInput),
          poolClosed ? el("div", "limit-alert", `Gişe kapandı (${pool.post}). Bu kupon kaydedilemez; Kopyala ile not alabilirsiniz.`) : null,
          !poolClosed && !draftAff.ok ? el("div", "limit-alert", draftAff.reason) : null,
          el("div", "row",
            btn(
              builder.savingIdx === dIdx ? "Kaydediliyor…" : "Bu Kuponu Kaydet",
              "btn primary",
              async () => {
                builder.savingIdx = dIdx;
                draw();
                try {
                  const ok = await saveDraftToFirestore(draft, pool);
                  if (ok) showToast(`Kaydedildi ✓ (${money.format(draft.cost)} TL)`, { label: "Kuponlarım’da Gör", onClick: () => { tab = "karne"; karneView = "my"; draw(); } });
                } catch {
                  showToast("Kayıt sırasında hata oluştu. Tekrar deneyin.");
                } finally {
                  builder.savingIdx = null;
                  draw();
                }
              },
              { disabled: builder.savingIdx !== null || draft.combos < 1 || !draftAff.ok || poolClosed }
            ),
            btn("Kopyala", "btn sm", () => {
              const lines = pool.race_ids.map((rid, i) => `${rMap.get(rid)?.no || pool.start + i}. koşu: ${(draft.selected[i] || []).join("-")}`);
              const misliStr = builder.misli > 1 ? ` · ${builder.misli}x Misli` : "";
              copyCouponText(`${pool.city} ${pool.name}${misliStr} (${money.format(draft.cost)} TL)`, lines, `${draft.combos} komb.`);
            }),
            draft.isManual ? btn("Otomatiğe Dön", "btn sm", () => { recalcDrafts(); draw(); }) : null
          )
        )
      )
    );
  });

  parts.push(el("div", "split-workspace", settingsCard, rightCol));

  if (builder.drafts.length === 1) {
    const d0 = builder.drafts[0];
    const d0Aff = checkCouponAffordability(wallet, d0.cost);
    const probTxt = d0.hitProb != null ? `Tahmini %${(d0.hitProb * 100).toFixed(1)}` : "";
    parts.push(
      el("div", "builder-sticky-bar has-mobile-nav",
        el("div", "builder-sticky-meta",
          el("b", "", `${money.format(d0.cost)} TL`),
          el("span", "", `${whole.format(d0.combos)} komb.${probTxt ? ` · ${probTxt}` : ""}`)
        ),
        btn(
          builder.savingIdx === 0 ? "Kaydediliyor…" : "Kaydet",
          "btn sm primary",
          async () => {
            builder.savingIdx = 0;
            draw();
            try {
              const ok = await saveDraftToFirestore(d0, pool);
              if (ok) showToast(`Kaydedildi ✓ (${money.format(d0.cost)} TL)`, { label: "Kuponlarım’da Gör", onClick: () => { tab = "karne"; karneView = "my"; draw(); } });
            } catch {
              showToast("Kayıt sırasında hata oluştu. Tekrar deneyin.");
            } finally {
              builder.savingIdx = null;
              draw();
            }
          },
          { disabled: builder.savingIdx !== null || d0.combos < 1 || !d0Aff.ok || poolClosed }
        )
      )
    );
  }
  return parts;
}

function renderSingleBuilder(wallet) {
  const races = data?.races || [];
  if (!races.length) return [el("div", "card coupon soft", "Bugün için koşu bulunamadı.")];
  const r = racesById().get(builder.singleRaceId) || races[0];
  builder.singleRaceId = r.id;
  const raceClosed = isCouponClosed(data.date, r.post);
  const r2 = builder.singleBet === "ÇİFTE" ? nextCityRace(r) : null;
  const cifteInvalid = builder.singleBet === "ÇİFTE" && !r2;

  const raceSel = el("select", "input");
  raceSel.id = "s-race";
  for (const item of races) {
    const cl = isCouponClosed(data.date, item.post);
    const opt = el("option", "", `${item.post || "--:--"} · ${item.city} ${item.no}. koşu${cl ? " · [Kapalı]" : ""}`);
    opt.value = item.id;
    opt.selected = item.id === r.id;
    raceSel.append(opt);
  }
  raceSel.addEventListener("change", () => {
    builder.singleRaceId = raceSel.value;
    builder.singleSelected = [];
    builder.singleSelected2 = [];
    draw();
  });

  const singleAff = checkCouponAffordability(wallet, builder.singleStake);
  const blockReason = raceClosed
    ? `Gişe kapandı: ${r.city} ${r.no}. koşu (${r.post || "--:--"}) başladı, yeni bahis kaydedilemez.`
    : cifteInvalid
      ? "Son koşuda Çifte oynanamaz; bir önceki koşuyu seçin."
      : (!singleAff.ok ? singleAff.reason : "");
  const singleAlert = el("div", "limit-alert", blockReason);
  singleAlert.hidden = !blockReason;

  const singleSaveBtn = btn(
    builder.savingIdx === "single" ? "Kaydediliyor…" : "Tekil Bahsi Kaydet",
    "btn primary",
    saveSingleToFirestore,
    { disabled: builder.savingIdx !== null || Boolean(blockReason), style: "width:100%" }
  );
  const stickyStakeEl = el("b", "", `${money.format(builder.singleStake)} TL · ${builder.singleBet}`);
  const stickySaveBtn = btn(
    builder.savingIdx === "single" ? "Kaydediliyor…" : "Kaydet",
    "btn sm primary",
    saveSingleToFirestore,
    { disabled: builder.savingIdx !== null || Boolean(blockReason) }
  );

  const stakeInput = el("input", "input");
  stakeInput.type = "text";
  stakeInput.inputMode = "numeric";
  stakeInput.id = "s-stake";
  stakeInput.value = String(builder.singleStake);
  stakeInput.addEventListener("input", () => {
    builder.singleStake = parsePositiveNum(stakeInput.value, builder.singleStake);
    const liveAff = checkCouponAffordability(myWalletStatus(), builder.singleStake);
    const liveReason = raceClosed
      ? `Gişe kapandı: ${r.city} ${r.no}. koşu (${r.post || "--:--"}) başladı, yeni bahis kaydedilemez.`
      : cifteInvalid
        ? "Son koşuda Çifte oynanamaz; bir önceki koşuyu seçin."
        : (!liveAff.ok ? liveAff.reason : "");
    singleAlert.textContent = liveReason;
    singleAlert.hidden = !liveReason;
    const isDis = builder.savingIdx !== null || Boolean(liveReason);
    singleSaveBtn.disabled = isDis;
    stickySaveBtn.disabled = isDis;
    stickyStakeEl.textContent = `${money.format(builder.singleStake)} TL · ${builder.singleBet}`;
  });

  const noteInput = el("input", "input");
  noteInput.type = "text";
  noteInput.maxLength = 200;
  noteInput.id = "s-note";
  noteInput.placeholder = "Not (isteğe bağlı)";
  noteInput.value = builder.singleNote;
  noteInput.addEventListener("input", () => { builder.singleNote = noteInput.value; });

  const leftCard = el(
    "div",
    "card coupon sticky-col",
    el("h2", "", "Tekil Bahis Ayarları"),
    el("div", "field", mkLabel("s-race", "Koşu"), raceSel),
    el("div", "field",
      el("label", "", "Bahis türü"),
      el("div", "pill-row",
        ...["GANYAN", "PLASE", "İKİLİ", "SIRALI İKİLİ", "ÜÇLÜ BAHİS", "SIRALI ÜÇLÜ", "ÇİFTE"].map((bt) =>
          btn(bt, "pill", () => {
            builder.singleBet = bt;
            builder.singleSelected = [];
            builder.singleSelected2 = [];
            draw();
          }, { "aria-pressed": builder.singleBet === bt })
        )
      )
    ),
    el("div", "field",
      mkLabel("s-stake", "Toplam bahis tutarı (TL)"),
      el("div", "pill-row",
        ...[50, 100, 200, 500].map((v) =>
          btn(`${v} TL`, "pill", () => { builder.singleStake = v; draw(); }, { "aria-pressed": builder.singleStake === v })
        )
      ),
      stakeInput
    ),
    el("div", "field", mkLabel("s-note", "Not"), noteInput),
    singleAlert,
    singleSaveBtn
  );

  const orderedPickMode = builder.singleBet === "SIRALI İKİLİ" || builder.singleBet === "SIRALI ÜÇLÜ";
  const mkHorseGrid = (raceObj, selArr) => {
    const runners = raceObj.runners || [];
    const sortedRunners = sortRunnersList(runners, builder.sortBy);
    return el("div", "runner-list cols-2",
      ...sortedRunners.map((h) => {
        const idx = selArr.indexOf(h.n);
        const active = idx >= 0;
        return renderBuilderRunnerRow(h, runners, {
          active,
          orderedIdx: orderedPickMode ? idx : -1,
          onToggle: () => {
            if (active) selArr.splice(idx, 1);
            else selArr.push(h.n);
            draw();
          },
        });
      })
    );
  };

  const helpText =
    builder.singleBet === "PLASE" ? "Plase (ilk 2): en sık tutan ve kasayı en dengeli koruyan seçenek · ×1.5+ sarı rozet değer adayıdır."
    : builder.singleBet === "SIRALI İKİLİ" ? "1. ve 2. sırayla iki at seçin."
    : builder.singleBet === "SIRALI ÜÇLÜ" ? "1., 2. ve 3. sırayla tam 3 at seçin (tek kombinasyon)."
    : builder.singleBet === "ÜÇLÜ BAHİS" ? "3 at seçin (6 sıra kombine edilir)."
    : builder.singleBet === "ÇİFTE" ? "Art arda iki koşudan en az birer at seçin."
    : "Oynamak istediğiniz atlara dokunun (M%: model · A%: AGF · sarı ×1.5+: değer adayı · yeşil: canlı ganyan).";

  const topValHit = (r.runners || [])
    .map((h) => ({ h, v: runnerValueInfo(h, r.runners) }))
    .filter((x) => x.v)
    .sort((a, b) => b.v.ratio - a.v.ratio)[0] || null;

  const rightBody = [
    el("div", "top",
      el("h2", "", builder.singleBet === "ÇİFTE" && r2 ? `${r.city} ${r.no}-${r2.no}. koşu · ÇİFTE` : `${r.city} ${r.no}. koşu · ${r.post || "--:--"}`),
      el("div", "leg-actions",
        btn("At No", "mini-pill", () => { builder.sortBy = "no"; draw(); }, { "aria-pressed": builder.sortBy === "no" }),
        btn("Model %", "mini-pill", () => { builder.sortBy = "model"; draw(); }, { "aria-pressed": builder.sortBy === "model" })
      )
    ),
    el("p", "soft", helpText),
    topValHit && !raceClosed && builder.singleBet !== "ÇİFTE"
      ? el("div", "row",
          el("span", "tag-star", `DEĞER ×${topValHit.v.ratio}`),
          btn(`#${topValHit.h.n} ${shortName(topValHit.h.name || "")} · Plase Seç`, "mini-pill", () => {
            builder.singleBet = "PLASE";
            builder.singleSelected = [Number(topValHit.h.n)];
            builder.singleNote = `Değer fırsatı (×${topValHit.v.ratio}) · Plase`;
            draw();
          })
        )
      : null,
  ];

  if (builder.singleBet === "ÇİFTE") {
    rightBody.push(
      el("div", "leg-box",
        el("div", "leg-head", el("b", "", `1. Ayak · ${r.no}. koşu (${r.post || "--:--"})`), el("span", "badge accent", `${builder.singleSelected.length} at`)),
        mkHorseGrid(r, builder.singleSelected)
      ),
      r2 ? el("div", "leg-box",
        el("div", "leg-head", el("b", "", `2. Ayak · ${r2.no}. koşu (${r2.post || "--:--"})`), el("span", "badge accent", `${builder.singleSelected2.length} at`)),
        mkHorseGrid(r2, builder.singleSelected2)
      ) : el("div", "limit-alert", "Bu şehirde sonraki koşu yok; Çifte için bir önceki koşuyu seçin.")
    );
  } else {
    rightBody.push(
      el("div", "row", el("span", "badge accent", `${builder.singleSelected.length} at seçili`)),
      mkHorseGrid(r, builder.singleSelected)
    );
  }

  const rightCard = el("div", "card coupon", ...rightBody);
  return [
    el("div", "split-workspace", leftCard, rightCard),
    el("div", "builder-sticky-bar has-mobile-nav",
      el("div", "builder-sticky-meta",
        stickyStakeEl,
        el("span", "", `${r.city} ${r.no}. koşu · ${builder.singleSelected.length} at seçili`)
      ),
      stickySaveBtn
    ),
  ];
}

function renderLedgerDetails(entries, title = "Kasa Hareketlerim") {
  if (!entries || !entries.length) return null;
  const rows = entries.map((tx) => {
    const amt = Number(tx.amount_tl || 0);
    const kindLbl = LEDGER_KIND_TR[tx.kind] || tx.kind || "";
    const meta = [kindLbl, tx.note || "", formatTrTimestamp(tx.created_at || tx.created_at_ms)].filter(Boolean).join(" · ");
    return el("div", "ledger-row",
      el("div", "",
        el("div", "name", kindLbl || "Hareket"),
        el("div", "soft", meta)
      ),
      el("span", amt > 0 ? "res win" : "res lose", `${amt > 0 ? "+" : ""}${money.format(amt)} TL`)
    );
  });
  return el("details", "card section-wrap",
    el("summary", "",
      el("span", "race-title", el("span", "", `${title} (${entries.length})`)),
      el("span", "chip", "Geçmiş")
    ),
    el("div", "body", ...rows)
  );
}

// ---------------------------------------------------------------- Kuponlarım + Kişisel Karne
function renderMyCouponsTab() {
  const parts = [];
  const tEl = renderToast();
  if (tEl) parts.push(tEl);

  if (!currentUser) {
    parts.push(
      el("div", "card coupon",
        el("h2", "", "Kişisel Karnem & Kuponlarım"),
        el("p", "soft", "Kayıtlı kağıt üstü kuponlarınızı ve tutma istatistiklerinizi görmek için Apple veya Google ile tek tıkla giriş yapın."),
        btn("Giriş Yap", "btn primary", () => openAuthModal("Kişisel karnenizi görmek için giriş yapın."))
      )
    );
    return parts;
  }

  if (isLegacyMember) {
    const wallet = myWalletStatus();
    const wBar = renderWalletBar(wallet);
    if (wBar) parts.push(wBar);
  }

  if (!savedCoupons.length) {
    parts.push(
      el("div", "card coupon",
        el("h2", "", "Kayıtlı kuponunuz yok"),
        el("p", "soft", "“Kupon Yap” sekmesinden 200 / 300 / 500 TL veya istediğiniz bütçeyle otomatik ya da elle kupon oluşturup kaydedebilirsiniz. Koşular bitince sonuçlar ve ikramiyeler kasanıza otomatik işlenir."),
        btn("Kupon Yap’a Git", "btn primary", () => { tab = "builder"; draw(); })
      )
    );
    const led = renderLedgerDetails(userLedger);
    if (led) parts.push(led);
    return parts;
  }

  const pk = buildPersonalKarne(savedCoupons, dayResults);
  const t = pk.total;
  const hitRate = t.n ? `%${Math.round((100 * t.hit) / t.n)}` : "—";
  const karneCard = el(
    "div",
    "card coupon",
    el("div", "top",
      el("h2", "", "Kişisel Karnem"),
      t.wait ? el("span", "badge", `${t.wait} bekliyor`) : null
    ),
    el("div", "kpi-grid",
      el("div", "kpi-tile", el("div", "kpi-label", "Sonuçlanan"), el("div", "kpi-val", t.n ? `${t.hit}/${t.n}` : "0")),
      el("div", "kpi-tile", el("div", "kpi-label", "İsabet"), el("div", "kpi-val", hitRate)),
      el("div", "kpi-tile", el("div", "kpi-label", "Yatan / Dönen"), el("div", "kpi-val", `${whole.format(t.stake)} / ${whole.format(t.ret)} TL`)),
      el("div", "kpi-tile",
        el("div", "kpi-label", "Net"),
        el("div", `kpi-val ${t.net > 0 ? "res win" : t.net < 0 ? "res lose" : ""}`, t.n ? signed(t.net) : "—")
      )
    ),
    currentMember?.role !== "admin"
      ? el("div", "hint-line", "Kasa ve harcama limiti doğruluğu için kayıtlı kuponlar silinemez; gerekirse yönetici iptal edebilir.")
      : null
  );
  if (pk.days.length > 1) {
    for (const d of pk.days.slice(0, 7)) {
      if (!d.n && !d.wait) continue;
      karneCard.append(
        el("div", "bet",
          el("div", "top",
            el("span", "type", trDate(d.date)),
            d.n ? el("span", d.net > 0 ? "res win" : d.net < 0 ? "res lose" : "res", signed(d.net)) : el("span", "soft", `${d.wait} bekliyor`)
          ),
          d.n ? el("div", "who", `${d.hit}/${d.n} tuttu · yatan ${whole.format(d.stake)} TL · dönen ${whole.format(d.ret)} TL`) : null
        )
      );
    }
  }
  parts.push(karneCard);

  const dates = [...new Set(savedCoupons.map((c) => c.date))].sort((a, b) => b.localeCompare(a));
  if (dates.length > 1) {
    parts.push(
      el("div", "section-wrap pill-row",
        btn(`Tümü (${savedCoupons.length})`, "pill", () => { savedDateFilter = "all"; draw(); }, { "aria-pressed": savedDateFilter === "all" }),
        ...dates.slice(0, 6).map((d) =>
          btn(trDate(d), "pill", () => { savedDateFilter = d; draw(); }, { "aria-pressed": savedDateFilter === d })
        )
      )
    );
  }

  const isAdmin = currentMember?.role === "admin";
  const shown = savedDateFilter === "all" ? savedCoupons : savedCoupons.filter((c) => c.date === savedDateFilter);
  const couponCards = shown.map((c) => {
    const ev = evaluateSavedCoupon(c, dayResults[c.date]);
    const savedTime = c.created_at_ms
      ? new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }).format(new Date(c.created_at_ms))
      : "";
    const grid = el("div", "legs");
    const dayRacesMap = dayResults[c.date]?.races || {};
    (c.legs || []).forEach((leg, i) => {
      const hRes = ev.hits[i];
      const rid = leg.race_id || (c.race_ids || [])[i];
      const rFinish = dayRacesMap[rid]?.finish;
      const winHint = hRes === false && Array.isArray(rFinish) && rFinish.length
        ? el("span", "leg-winner", `Kazanan: #${rFinish[0]}`)
        : null;
      grid.append(
        el("span", "soft", `${leg.no}. koşu`),
        el("b", "", (leg.horses || []).join(" - ")),
        hRes == null
          ? el("span", "")
          : el("span", "", el("span", hRes ? "res win" : "res lose", hRes ? "✓" : "✗"), winHint)
      );
    });
    const decided = ev.hits.filter((h) => h != null);
    const ok = decided.filter(Boolean).length;
    const outcome =
      ev.late ? el("div", "outcome soft", "Geç kayıt · kasa ve karneye sayılmaz")
      : ev.status === "win" ? el("div", "outcome res win", `✓ Tuttu · ikramiye ${money.format(ev.payout)} TL (${signed(ev.net)})`)
      : ev.status === "lose" ? el("div", "outcome res lose", `✗ Tutmadı · ${ok}/${c.legs.length} ayak tuttu`)
      : ev.status === "void" ? el("div", "outcome soft", "Sayılmadı / iptal")
      : decided.length ? el("div", "outcome soft", `${ok}/${decided.length} ayak tuttu, ${c.legs.length - decided.length} ayak kaldı`)
      : el("div", "outcome soft", "Sonuç bekleniyor");

    return el("div", "card coupon",
      el("div", "top",
        el("div", "",
          el("b", "", c.title),
          " ",
          el("span", "badge accent", strategyLabel(c.strategy)),
          ev.late ? " " : null,
          ev.late ? el("span", "badge warn", "geç kayıt") : null
        ),
        el("div", "row",
          btn("Kopyala", "btn sm", () => {
            const lines = (c.legs || []).map((l) => `${l.no}. koşu: ${(l.horses || []).join("-")}`);
            copyCouponText(`${c.title} (${trDate(c.date)})`, lines, `${c.combos} komb.`);
          }),
          isAdmin ? btn(svgIcon("ico-trash", "ico-sm"), "icon-btn logout-btn", () => askDeleteCoupon(c), {
            "aria-label": "Kuponu sil",
            title: "Kuponu sil",
            style: "width:36px;height:36px",
          }) : null
        )
      ),
      el("div", "soft",
        `${trDate(c.date)} · ${c.city} · ${whole.format(c.combos)} komb. · ${money.format(c.cost_tl)} TL` +
        (savedTime ? ` · kayıt ${savedTime}` : "")
      ),
      c.note ? el("div", "who", `Not: ${c.note}`) : null,
      grid,
      outcome
    );
  });

  parts.push(el("div", "section-wrap grid-2", ...couponCards));
  if (isLegacyMember) {
    const led = renderLedgerDetails(userLedger);
    if (led) parts.push(led);
  }
  return parts;
}

// ---------------------------------------------------------------- Üyeler & Kasa/Limit Yönetimi (yalnız admin)
async function openWalletModal(member) {
  if (!currentUser || currentMember?.role !== "admin") return;
  walletBody.replaceChildren(el("div", "soft", "Üye kasa ve harcama bilgileri yükleniyor…"));
  walletDialog.showModal();

  let memberCoupons = [];
  let memberLedger = [];
  try {
    const [cSnap, lSnap] = await Promise.all([
      getDocs(query(collection(db, "users", member.uid, "coupons"), orderBy("created_at", "desc"), limit(500))),
      getDocs(query(collection(db, "users", member.uid, "ledger"), orderBy("created_at", "desc"), limit(15))),
    ]);
    memberCoupons = cSnap.docs.map((d) => {
      const raw = d.data();
      return { id: d.id, ...raw, created_at_ms: raw.created_at?.toMillis ? raw.created_at.toMillis() : null };
    });
    if (adminKarne.loaded) adminKarne.couponsByUid[member.uid] = memberCoupons;
    memberLedger = lSnap.docs.map((d) => {
      const raw = d.data();
      return { id: d.id, ...raw, created_at_ms: raw.created_at?.toMillis ? raw.created_at.toMillis() : null };
    });
    const missingDates = memberCoupons.map((c) => c.date).filter((d) => d && !dayResults[d]);
    if (missingDates.length) await ensureDayResults(missingDates);
  } catch {
    walletBody.replaceChildren(
      el("div", "limit-alert", "Üye verileri okunamadı. Yetkinizi ve bağlantınızı kontrol edin."),
      el("div", "dialog-actions", btn("Kapat", "btn", () => walletDialog.close("close")))
    );
    return;
  }

  const liveW = computeWalletStatus(member, memberCoupons, dayResults);
  const baseGranted = Number(member.wallet_granted_tl ?? 0);
  const memberName = member.name || displayUsername(member.email);

  const unlimChk = el("input");
  unlimChk.type = "checkbox";
  unlimChk.id = "wd-unlim";
  unlimChk.checked = Boolean(member.wallet_unlimited);

  const deltaIn = el("input", "input");
  deltaIn.type = "text";
  deltaIn.inputMode = "decimal";
  deltaIn.id = "wd-delta";
  deltaIn.placeholder = "örn. +1000 veya -500 (boş = değişiklik yok)";
  deltaIn.value = "";

  const kindSel = el("select", "input");
  kindSel.id = "wd-kind";
  for (const [k, lbl] of [["topup", "Bakiye Yükleme"], ["chip_sale", "Çip Satışı"], ["grant", "Başlangıç"], ["adjust", "Düzeltme"], ["refund", "İade"]]) {
    const opt = el("option", "", lbl);
    opt.value = k;
    kindSel.append(opt);
  }

  const noteIn = el("input", "input");
  noteIn.type = "text";
  noteIn.id = "wd-note";
  noteIn.maxLength = 200;
  noteIn.placeholder = "örn. Haftalık bakiye, elden ödeme";

  const limInputs = {};
  for (const [k, lbl] of PERIOD_KEYS) {
    const inp = el("input", "input");
    inp.type = "text";
    inp.inputMode = "numeric";
    inp.id = `wd-lim-${k}`;
    inp.placeholder = "Limitsiz";
    const curVal = member.limits?.[k];
    inp.value = typeof curVal === "number" ? String(curVal) : "";
    limInputs[k] = { inp, lbl };
  }

  const previewEl = el("div", "hint-line", "");
  const errEl = el("div", "form-error", "");
  errEl.setAttribute("role", "status");
  errEl.setAttribute("aria-live", "polite");

  const balSection = el("div", "");
  const updatePreview = () => {
    errEl.textContent = "";
    const unlim = unlimChk.checked;
    balSection.style.opacity = unlim ? ".45" : "1";
    deltaIn.disabled = unlim;
    kindSel.disabled = unlim;
    noteIn.disabled = unlim;
    if (unlim) {
      previewEl.textContent = "Sınırsız kasa açık: üyenin bakiye kısıtı olmayacak (aşağıdaki dönem limitleri yine geçerlidir).";
      return;
    }
    const delta = parseSignedAmount(deltaIn.value);
    if (Number.isNaN(delta)) {
      previewEl.textContent = "Geçerli bir tutar girin (örn. 1000 veya -500).";
      return;
    }
    const nextGranted = Math.round((baseGranted + delta) * 100) / 100;
    const nextBal = Math.round((nextGranted - liveW.spentAll + liveW.returnedAll) * 100) / 100;
    previewEl.textContent =
      `Mevcut verilen: ${money.format(baseGranted)} TL → Yeni verilen: ${money.format(nextGranted)} TL · ` +
      `Tahmini kalan kasa: ${money.format(nextBal)} TL`;
  };

  unlimChk.addEventListener("change", updatePreview);
  deltaIn.addEventListener("input", updatePreview);

  const quickRow = el("div", "pill-row",
    ...[500, 1000, 5000, -500].map((v) =>
      btn(`${v > 0 ? "+" : ""}${whole.format(v)} TL`, "pill", () => {
        if (unlimChk.checked) unlimChk.checked = false;
        const cur = parseSignedAmount(deltaIn.value);
        const next = (Number.isNaN(cur) ? 0 : cur) + v;
        deltaIn.value = next === 0 ? "" : (next > 0 ? `+${next}` : String(next));
        updatePreview();
      })
    ),
    btn("Sıfırla", "pill", () => { deltaIn.value = ""; updatePreview(); })
  );

  balSection.append(
    el("div", "field", el("label", "", "Hızlı bakiye ekle / düş"), quickRow),
    el("div", "split-2",
      el("div", "field", mkLabel("wd-delta", "Hareket tutarı (+/- TL)"), deltaIn),
      el("div", "field", mkLabel("wd-kind", "İşlem türü"), kindSel)
    ),
    el("div", "field", mkLabel("wd-note", "Açıklama (isteğe bağlı)"), noteIn)
  );

  const saveBtn = btn("Kaydet", "btn primary", null, { type: "submit" });
  const form = el("form", "",
    el("label", "check-row", unlimChk, el("span", "", "Sınırsız kasa")),
    balSection,
    previewEl,
    el("div", "group", "HARCAMA LİMİTLERİ (TL · BOŞ = LİMİTSİZ)"),
    el("div", "split-2",
      el("div", "field", mkLabel("wd-lim-daily", "Günlük"), limInputs.daily.inp),
      el("div", "field", mkLabel("wd-lim-weekly", "Haftalık"), limInputs.weekly.inp),
      el("div", "field", mkLabel("wd-lim-monthly", "Aylık"), limInputs.monthly.inp),
      el("div", "field", mkLabel("wd-lim-yearly", "Yıllık"), limInputs.yearly.inp)
    ),
    errEl,
    el("div", "dialog-actions",
      btn("Vazgeç", "btn", () => walletDialog.close("close")),
      saveBtn
    )
  );
  form.noValidate = true;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errEl.textContent = "";
    const unlim = unlimChk.checked;
    const delta = unlim ? 0 : parseSignedAmount(deltaIn.value);
    if (Number.isNaN(delta)) {
      errEl.textContent = "Hareket tutarı geçersiz (ör. 1000 veya -500).";
      deltaIn.focus();
      return;
    }
    const nextGranted = Math.round((baseGranted + delta) * 100) / 100;
    if (nextGranted < 0 || nextGranted > 100000000) {
      errEl.textContent = "Toplam verilen kasa 0 ile 100.000.000 TL arasında olmalı.";
      deltaIn.focus();
      return;
    }
    const newLimits = {};
    for (const [k, { inp, lbl }] of Object.entries(limInputs)) {
      const parsed = parseOptionalLimit(inp.value);
      if (Number.isNaN(parsed)) {
        errEl.textContent = `${lbl} limiti geçerli bir sayı olmalı (boş = limitsiz).`;
        inp.focus();
        return;
      }
      newLimits[k] = parsed;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Kaydediliyor…";
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "members", member.uid), {
        wallet_granted_tl: nextGranted,
        wallet_unlimited: unlim,
        limits: newLimits,
      });
      if (!unlim && delta !== 0) {
        const txRef = doc(collection(db, "users", member.uid, "ledger"));
        batch.set(txRef, {
          uid: member.uid,
          amount_tl: delta,
          kind: kindSel.value || "topup",
          note: noteIn.value.trim().slice(0, 200),
          by_uid: currentUser.uid,
          created_at: serverTimestamp(),
        });
      }
      await batch.commit();
      walletDialog.close("saved");
      showToast(`${memberName} kasa ve limitleri güncellendi ✓`);
    } catch {
      errEl.textContent = "Güncelleme kaydedilemedi. Bağlantınızı ve yetkinizi kontrol edin.";
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Kaydet";
    }
  });

  updatePreview();

  const statsGrid = el("div", "persona-stats",
    el("div", "persona-stat",
      el("div", "k", "Kalan Kasa"),
      el("div", "v", liveW.unlimited ? "Sınırsız" : `${money.format(liveW.balance)} TL`)
    ),
    el("div", "persona-stat", el("div", "k", "Bugün"), el("div", "v", `${whole.format(liveW.spent.daily)} TL`)),
    el("div", "persona-stat", el("div", "k", "Bu Hafta"), el("div", "v", `${whole.format(liveW.spent.weekly)} TL`)),
    el("div", "persona-stat", el("div", "k", "Bu Ay / Yıl"), el("div", "v", `${whole.format(liveW.spent.monthly)} / ${whole.format(liveW.spent.yearly)}`))
  );

  const ledgerBlock = memberLedger.length
    ? el("div", "section-wrap",
      el("div", "group", `SON KASA HAREKETLERİ (${memberLedger.length})`),
      ...memberLedger.slice(0, 8).map((tx) => {
        const amt = Number(tx.amount_tl || 0);
        const kindLbl = LEDGER_KIND_TR[tx.kind] || tx.kind || "";
        return el("div", "ledger-row",
          el("div", "",
            el("div", "name", kindLbl),
            el("div", "soft", [tx.note || "", formatTrTimestamp(tx.created_at || tx.created_at_ms)].filter(Boolean).join(" · "))
          ),
          el("span", amt > 0 ? "res win" : "res lose", `${amt > 0 ? "+" : ""}${money.format(amt)} TL`)
        );
      })
    )
    : null;

  walletBody.replaceChildren(
    el("div", "profile-hero",
      el("div", "profile-avatar-lg", initialsOf(member.name, member.email)),
      el("div", "",
        el("div", "name", memberName),
        el("div", "soft", `${displayUsername(member.email)} · ${memberCoupons.length} kupon`)
      )
    ),
    statsGrid,
    el("div", "section-wrap", form),
    ledgerBlock
  );
}

async function handleAddMember(e) {
  e.preventDefault();
  adminFormState.error = "";
  const rawUser = adminFormState.email.trim();
  const email = toAuthEmail(rawUser);
  const password = adminFormState.password;
  const name = (adminFormState.name.trim() || displayUsername(email).split("@")[0]).slice(0, 80);
  const role = adminFormState.role === "admin" ? "admin" : "member";
  const walletUnlimited = Boolean(adminFormState.walletUnlimited);

  if (!rawUser || /\s/.test(rawUser) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    adminFormState.error = "Geçerli bir kullanıcı adı girin (boşluksuz, örn. ahmet veya serdal@kina.aile).";
    draw();
    return;
  }
  if (!password || password.length < 6) {
    adminFormState.error = "Şifre en az 6 karakter olmalı.";
    draw();
    return;
  }

  let walletGranted = 0;
  if (!walletUnlimited) {
    const parsedGrant = parseOptionalLimit(adminFormState.walletGranted);
    if (parsedGrant === null || Number.isNaN(parsedGrant) || parsedGrant > 10000000) {
      adminFormState.error = "Başlangıç kasası 0 ile 10.000.000 TL arasında geçerli bir tutar olmalı (ör. 1000).";
      draw();
      return;
    }
    walletGranted = parsedGrant;
  }

  const limits = {};
  const rawLimitMap = [
    ["daily", "Günlük", adminFormState.limitDaily],
    ["weekly", "Haftalık", adminFormState.limitWeekly],
    ["monthly", "Aylık", adminFormState.limitMonthly],
    ["yearly", "Yıllık", adminFormState.limitYearly],
  ];
  for (const [k, lbl, rawVal] of rawLimitMap) {
    const parsed = parseOptionalLimit(rawVal);
    if (Number.isNaN(parsed)) {
      adminFormState.error = `${lbl} limiti geçerli bir sayı olmalı (boş = limitsiz).`;
      draw();
      return;
    }
    limits[k] = parsed;
  }

  adminFormState.busy = true;
  draw();
  let helperApp = null;
  try {
    helperApp = initializeApp(firebaseConfig, `admin-helper-${Date.now()}`);
    const helperAuth = getAuth(helperApp);
    const cred = await createUserWithEmailAndPassword(helperAuth, email, password);
    const newUid = cred.user.uid;
    await signOut(helperAuth);

    const batch = writeBatch(db);
    batch.set(doc(db, "members", newUid), {
      email,
      name,
      active: true,
      role,
      createdAt: serverTimestamp(),
      wallet_granted_tl: walletGranted,
      wallet_unlimited: walletUnlimited,
      limits,
    });
    if (!walletUnlimited && walletGranted > 0) {
      const txRef = doc(collection(db, "users", newUid, "ledger"));
      batch.set(txRef, {
        uid: newUid,
        amount_tl: walletGranted,
        kind: "grant",
        note: "Başlangıç kasası",
        by_uid: currentUser.uid,
        created_at: serverTimestamp(),
      });
    }
    await batch.commit();

    adminFormState.email = "";
    adminFormState.password = "";
    adminFormState.name = "";
    adminFormState.role = "member";
    adminFormState.walletGranted = "1000";
    adminFormState.walletUnlimited = false;
    adminFormState.limitDaily = "";
    adminFormState.limitWeekly = "";
    adminFormState.limitMonthly = "";
    adminFormState.limitYearly = "";
    adminFormState.showPass = false;
    showToast(
      `Üye eklendi ✓ (${displayUsername(email)} · ${walletUnlimited ? "Sınırsız kasa" : `${whole.format(walletGranted)} TL kasa`})`
    );
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/email-already-in-use") {
      adminFormState.error = "Bu kullanıcı adı zaten kayıtlı. Aşağıdaki listeden Aktif/Pasif yapabilirsiniz.";
    } else if (code === "auth/weak-password") {
      adminFormState.error = "Şifre çok zayıf (en az 6 karakter olmalı).";
    } else if (code === "auth/invalid-email") {
      adminFormState.error = "Geçersiz kullanıcı adı biçimi.";
    } else {
      adminFormState.error = "Üye eklenemedi. Yetkinizi ve bağlantınızı kontrol edin.";
    }
  } finally {
    if (helperApp) {
      try { await deleteApp(helperApp); } catch {}
    }
    adminFormState.busy = false;
    draw();
  }
}

async function toggleMemberActive(member) {
  if (!currentUser || member.uid === currentUser.uid) return;
  adminFormState.togglingUid = member.uid;
  draw();
  try {
    await updateDoc(doc(db, "members", member.uid), { active: !member.active });
    showToast(`${displayUsername(member.email)} ${member.active ? "pasif yapıldı" : "etkinleştirildi"} ✓`);
  } catch {
    showToast("Üye durumu güncellenemedi.");
  } finally {
    adminFormState.togglingUid = null;
    draw();
  }
}

async function loadGlobalKarne() {
  if (!currentUser || currentMember?.role !== "admin" || adminKarne.loading) return;
  if (!membersList.length) {
    adminKarne.error = "Üye listesi henüz yüklenmedi; birkaç saniye sonra tekrar deneyin.";
    draw();
    return;
  }
  const reqUid = currentUser.uid;
  const targets = [...membersList];
  adminKarne.loading = true;
  adminKarne.error = "";
  draw();

  const nextMap = {};
  const failedUids = [];
  const missingDates = new Set();

  try {
    const BATCH = 8;
    for (let i = 0; i < targets.length; i += BATCH) {
      const slice = targets.slice(i, i + BATCH);
      const res = await Promise.allSettled(
        slice.map(async (m) => {
          const snap = await getDocs(
            query(collection(db, "users", m.uid, "coupons"), orderBy("created_at", "desc"), limit(500))
          );
          const list = snap.docs.map((d) => {
            const raw = d.data();
            return { id: d.id, ...raw, created_at_ms: raw.created_at?.toMillis ? raw.created_at.toMillis() : null };
          });
          return { uid: m.uid, list };
        })
      );
      res.forEach((item, idx) => {
        const uid = slice[idx].uid;
        if (item.status === "fulfilled") {
          nextMap[uid] = item.value.list;
          for (const c of item.value.list) {
            if (c.date && !dayResults[c.date]) missingDates.add(c.date);
          }
        } else {
          failedUids.push(uid);
        }
      });
    }
    if (missingDates.size) {
      await ensureDayResults([...missingDates]);
    }
    if (!currentUser || currentUser.uid !== reqUid || currentMember?.role !== "admin") return;
    adminKarne.couponsByUid = nextMap;
    adminKarne.failedUids = failedUids;
    adminKarne.loaded = true;
    adminKarne.loadedAt = Date.now();
    if (failedUids.length === targets.length && targets.length > 0) {
      adminKarne.error = "Üye kuponları okunamadı. Yetkinizi ve bağlantınızı kontrol edin.";
    }
  } catch {
    if (!currentUser || currentUser.uid !== reqUid) return;
    adminKarne.error = "Global karne yüklenirken hata oluştu.";
  } finally {
    if (currentUser && currentUser.uid === reqUid) {
      adminKarne.loading = false;
      draw();
    }
  }
}

function focusGlobalKarneMember(uid) {
  adminKarne.expandedUid = uid;
  draw();
  requestAnimationFrame(() => {
    const node = document.getElementById(`gk-row-${uid}`);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

function renderAdminGlobalKarne() {
  const out = [];

  if (adminKarne.loading && !adminKarne.loaded) {
    out.push(
      el("div", "card coupon",
        el("h2", "", "Global Üye Karnesi"),
        el("p", "soft", `${membersList.length} üyenin kuponları ve yarış sonuçları hesaplanıyor…`)
      )
    );
    return out;
  }

  if (!adminKarne.loaded) {
    out.push(
      el("div", "card coupon",
        el("div", "top",
          el("h2", "", "Global Üye Karnesi"),
          btn("Verileri Yükle", "btn primary sm", () => loadGlobalKarne())
        ),
        adminKarne.error
          ? el("div", "limit-alert", adminKarne.error)
          : el("p", "soft", "Tüm kayıtlı üyelerin kuponlarını tek tabloda toplayıp en başarılıları ve en çok kaybedenleri listeler.")
      )
    );
    return out;
  }

  const gk = buildGlobalKarne(membersList, adminKarne.couponsByUid, dayResults, {
    period: adminKarne.period,
    minCoupons: adminKarne.minCoupons,
  });
  const s = gk.summary;
  const hitPct = s.hitRate == null ? "—" : `%${Math.round(s.hitRate)}`;
  const roiTxt = s.roi == null ? "—" : `${s.roi > 0 ? "+" : ""}${s.roi.toFixed(1)}%`;
  const netCls = s.n ? (s.net > 0 ? "res win" : s.net < 0 ? "res lose" : "") : "";
  const updatedStr = adminKarne.loadedAt
    ? new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }).format(new Date(adminKarne.loadedAt))
    : "";

  out.push(
    el("div", "card coupon",
      el("div", "top",
        el("div", "row",
          el("h2", "", "Global Üye Karnesi"),
          updatedStr ? el("span", "badge", `Güncel ${updatedStr}`) : null
        ),
        btn(adminKarne.loading ? "Yükleniyor…" : "Yenile", "btn sm", () => loadGlobalKarne(), { disabled: adminKarne.loading })
      ),
      el("p", "soft",
        "Kayıtlı tüm üyelerin resmî sonuçlara göre toplu karnesidir (geç kayıtlar ve iptaller hariç). " +
        "Kısa dönemde şans payını elemek için en az kupon filtresini kullanabilirsiniz."
      ),
      adminKarne.error ? el("div", "limit-alert", adminKarne.error) : null,
      adminKarne.failedUids.length && adminKarne.failedUids.length < membersList.length
        ? el("div", "hint-line", `Not: ${adminKarne.failedUids.length} üyenin kuponları okunamadı.`)
        : null,
      el("div", "kpi-grid",
        el("div", "kpi-tile",
          el("div", "kpi-label", "Oynayan Üye"),
          el("div", "kpi-val", `${s.settledPlayers} / ${s.totalMembers}`)
        ),
        el("div", "kpi-tile",
          el("div", "kpi-label", "Sonuçlanan · İsabet"),
          el("div", "kpi-val", s.n ? `${s.hit}/${s.n} (${hitPct})` : "0")
        ),
        el("div", "kpi-tile",
          el("div", "kpi-label", "Yatan / Dönen"),
          el("div", "kpi-val", `${whole.format(s.stake)} / ${whole.format(s.ret)} TL`)
        ),
        el("div", "kpi-tile",
          el("div", "kpi-label", "Global Net · Kâr %"),
          el("div", `kpi-val ${netCls}`, s.n ? `${signed(s.net)} (${roiTxt})` : "—")
        )
      ),
      el("div", "karne-toolbar section-wrap",
        el("div", "seg-switch",
          ...[
            ["all", "Tümü"],
            ["30d", "Son 30 Gün"],
            ["7d", "Son 7 Gün"],
          ].map(([k, lbl]) =>
            btn(lbl, "", () => { adminKarne.period = k; draw(); }, { "aria-pressed": adminKarne.period === k })
          )
        ),
        el("div", "pill-row",
          ...[
            [0, "Tüm Üyeler"],
            [5, "≥ 5 Kupon"],
            [10, "≥ 10 Kupon"],
          ].map(([k, lbl]) =>
            btn(lbl, "pill", () => { adminKarne.minCoupons = k; draw(); }, { "aria-pressed": adminKarne.minCoupons === k })
          )
        )
      ),
      el("div", "pill-row",
        ...[
          ["net_desc", "En Başarılı (Net ↓)"],
          ["net_asc", "En Çok Kaybeden (Net ↑)"],
          ["roi_desc", "Kâr % ↓"],
          ["roi_asc", "Kâr % ↑"],
          ["hit_desc", "İsabet %"],
          ["n_desc", "En Çok Oynayan"],
        ].map(([k, lbl]) =>
          btn(lbl, "pill", () => { adminKarne.sort = k; draw(); }, { "aria-pressed": adminKarne.sort === k })
        )
      ),
      el("div", "who",
        `${s.winners} üye artıda · ${s.losers} üye ekside` +
        (s.wait ? ` · ${s.wait} kupon sonuç bekliyor` : "") +
        (s.lateCount ? ` · ${s.lateCount} geç kayıt dışlandı` : "")
      )
    )
  );

  // En Başarılılar ve En Çok Kaybedenler özet vitrini
  const renderPickCard = (title, items, kind) => {
    const card = el("div", "card coupon",
      el("div", "top",
        el("h2", "", title),
        el("span", kind === "win" ? "badge accent" : "badge danger", `${items.length} üye`)
      )
    );
    if (!items.length) {
      card.append(
        el("p", "soft",
          adminKarne.minCoupons
            ? `Bu dönemde en az ${adminKarne.minCoupons} sonuçlanan kuponla ${kind === "win" ? "artıda" : "ekside"} üye yok.`
            : `Bu dönemde ${kind === "win" ? "artıda" : "ekside"} sonuçlanan üye yok.`
        )
      );
      return card;
    }
    items.forEach((r, idx) => {
      const mName = r.member.name || displayUsername(r.member.email);
      const rTxt = r.roi == null ? "—" : `${r.roi > 0 ? "+" : ""}${r.roi.toFixed(1)}%`;
      const rowBtn = el("button", "gk-pick-btn",
        el("div", "member-row",
          el("span", `gk-rank ${kind}`, `#${idx + 1}`),
          el("div", "",
            el("b", "", mName),
            el("div", "who", `${r.hit}/${r.n} tuttu · isabet %${Math.round(r.hitRate ?? 0)} · Kâr ${rTxt}`)
          )
        ),
        el("span", kind === "win" ? "res win" : "res lose", signed(r.net))
      );
      rowBtn.type = "button";
      rowBtn.addEventListener("click", () => focusGlobalKarneMember(r.uid));
      card.append(rowBtn);
    });
    return card;
  };

  out.push(
    el("div", "section-wrap grid-2",
      renderPickCard("En Başarılılar", gk.topWinners, "win"),
      renderPickCard("En Çok Kaybedenler", gk.topLosers, "lose")
    )
  );

  // Tüm üyelerin sıralı dökümü
  const sorted = sortGlobalKarneRows(gk.visibleRows, adminKarne.sort);
  if (!sorted.length) {
    out.push(
      el("div", "section-wrap card coupon soft",
        adminKarne.minCoupons
          ? `Seçili dönemde en az ${adminKarne.minCoupons} sonuçlanan kuponu olan üye bulunmuyor.`
          : "Henüz listelenecek üye yok."
      )
    );
    return out;
  }

  const cards = sorted.map((r, idx) => {
    const m = r.member;
    const mName = m.name || displayUsername(m.email);
    const rHit = r.hitRate == null ? "—" : `%${Math.round(r.hitRate)}`;
    const rRoi = r.roi == null ? "—" : `${r.roi > 0 ? "+" : ""}${r.roi.toFixed(1)}%`;
    const rNetCls = r.n ? (r.net > 0 ? "res win" : r.net < 0 ? "res lose" : "res") : "soft";
    const rRoiCls = r.roi == null ? "" : (r.roi > 0 ? "res win" : r.roi < 0 ? "res lose" : "");
    const rankCls = r.n ? (r.net > 0 ? "gk-rank win" : r.net < 0 ? "gk-rank lose" : "gk-rank") : "gk-rank";
    const balTxt = r.wallet.unlimited ? "Sınırsız kasa" : `Kalan kasa: ${whole.format(r.wallet.balance ?? 0)} TL`;
    const isExpanded = adminKarne.expandedUid === r.uid;

    const card = el("div", "card coupon",
      el("div", "top",
        el("div", "member-row",
          el("span", rankCls, `#${idx + 1}`),
          el("div", "mini-avatar", initialsOf(m.name, m.email)),
          el("div", "",
            el("div", "row",
              el("b", "", mName),
              m.role === "admin" ? el("span", "badge accent", "Yönetici") : null,
              !m.active ? el("span", "badge danger", "Pasif") : null
            ),
            el("div", "who", `${displayUsername(m.email)} · ${balTxt}${r.lastDate ? ` · son ${trDate(r.lastDate)}` : ""}`)
          )
        ),
        el("span", rNetCls, r.n ? signed(r.net) : (r.wait ? `${r.wait} bekliyor` : "Oynamadı"))
      ),
      el("div", "persona-stats",
        el("div", "persona-stat", el("div", "k", "Kupon"), el("div", "v", r.n ? `${r.hit}/${r.n}` : (r.wait ? `0 (${r.wait} bk)` : "0"))),
        el("div", "persona-stat", el("div", "k", "İsabet"), el("div", "v", rHit)),
        el("div", "persona-stat", el("div", "k", "Yatan / Dönen"), el("div", "v", r.n ? `${whole.format(r.stake)} / ${whole.format(r.ret)}` : "—")),
        el("div", "persona-stat", el("div", "k", "Kâr % (ROI)"), el("div", `v ${rRoiCls}`, rRoi))
      ),
      el("div", "row section-wrap",
        btn(
          isExpanded ? "Detayı Gizle" : `Detay / Kuponlar (${r.coupons.length})`,
          "btn sm",
          () => { adminKarne.expandedUid = isExpanded ? null : r.uid; draw(); },
          { "aria-expanded": String(isExpanded) }
        ),
        btn("Kasa / Limit", "btn sm", () => openWalletModal(m))
      )
    );
    card.id = `gk-row-${r.uid}`;

    if (isExpanded) {
      const det = el("div", "gk-detail");
      if (r.byType.length) {
        det.append(
          el("div", "type", "BAHİS TÜRÜ DAĞILIMI"),
          el("div", "gk-type-chips",
            ...r.byType.map((bt) =>
              el("span", "gk-type-chip",
                el("span", "", `${bt.type} ${bt.hit}/${bt.n}`),
                el("span", bt.net > 0 ? "res win" : bt.net < 0 ? "res lose" : "soft", signed(bt.net))
              )
            )
          )
        );
      }
      if (r.coupons.length) {
        det.append(el("div", "type section-wrap", `SON KUPONLAR (${Math.min(10, r.coupons.length)} / ${r.coupons.length})`));
        for (const c of r.coupons.slice(0, 10)) {
          const ev = evaluateSavedCoupon(c, dayResults[c.date]);
          const resEl =
            ev.late ? el("span", "soft", "Geç kayıt")
            : ev.status === "win" ? el("span", "res win", `✓ ${signed(ev.net)}`)
            : ev.status === "lose" ? el("span", "res lose", `✗ ${signed(ev.net)}`)
            : ev.status === "void" ? el("span", "soft", "İptal")
            : el("span", "soft", "Bekliyor");
          det.append(
            el("div", "ledger-row",
              el("div", "",
                el("b", "", c.title || c.bet_name || "Kupon"),
                el("div", "who", `${trDate(c.date)} · ${c.city || ""} · ${money.format(Number(c.cost_tl || 0))} TL · ${strategyLabel(c.strategy)}`)
              ),
              resEl
            )
          );
        }
      } else {
        det.append(el("div", "soft", "Seçili dönemde kayıtlı kupon yok."));
      }
      card.append(det);
    }
    return card;
  });

  out.push(
    el("div", "section-wrap",
      el("div", "group", `ÜYE SIRALAMASI (${sorted.length})`),
      el("div", "grid-2", ...cards)
    )
  );
  return out;
}

function renderAdminTab() {
  const parts = [];
  const tEl = renderToast();
  if (tEl) parts.push(tEl);

  parts.push(
    el("div", "seg-switch",
      btn(`Üye Yönetimi (${membersList.length})`, "", () => { adminView = "members"; draw(); }, { "aria-pressed": adminView === "members" }),
      btn("Global Karne", "", () => {
        adminView = "karne";
        if (!adminKarne.loaded && !adminKarne.loading) loadGlobalKarne();
        else draw();
      }, { "aria-pressed": adminView === "karne" })
    )
  );

  if (adminView === "karne") {
    parts.push(...renderAdminGlobalKarne());
    return parts;
  }

  const emailIn = el("input", "input");
  emailIn.type = "text";
  emailIn.id = "adm-email";
  emailIn.name = "new_username";
  emailIn.autocomplete = "off";
  emailIn.spellcheck = false;
  emailIn.setAttribute("autocorrect", "off");
  emailIn.setAttribute("autocapitalize", "none");
  emailIn.setAttribute("enterkeyhint", "next");
  emailIn.required = true;
  emailIn.placeholder = "örn. ahmet veya ornek@kina.aile";
  emailIn.value = adminFormState.email;
  emailIn.addEventListener("input", () => { adminFormState.email = emailIn.value; adminFormState.error = ""; });

  const passIn = el("input", "input");
  passIn.type = adminFormState.showPass ? "text" : "password";
  passIn.id = "adm-pass";
  passIn.name = "new_password";
  passIn.autocomplete = "new-password";
  passIn.minLength = 6;
  passIn.setAttribute("enterkeyhint", "next");
  passIn.required = true;
  passIn.placeholder = "En az 6 karakter";
  passIn.value = adminFormState.password;
  passIn.addEventListener("input", () => { adminFormState.password = passIn.value; adminFormState.error = ""; });

  const nameIn = el("input", "input");
  nameIn.type = "text";
  nameIn.id = "adm-name";
  nameIn.name = "new_name";
  nameIn.maxLength = 80;
  nameIn.setAttribute("enterkeyhint", "next");
  nameIn.placeholder = "İsteğe bağlı görünen ad";
  nameIn.value = adminFormState.name;
  nameIn.addEventListener("input", () => { adminFormState.name = nameIn.value; });

  const grantIn = el("input", "input");
  grantIn.type = "text";
  grantIn.inputMode = "numeric";
  grantIn.id = "adm-grant";
  grantIn.placeholder = "1000";
  grantIn.value = adminFormState.walletGranted;
  grantIn.disabled = adminFormState.walletUnlimited;
  grantIn.addEventListener("input", () => { adminFormState.walletGranted = grantIn.value; adminFormState.error = ""; });

  const unlimChk = el("input");
  unlimChk.type = "checkbox";
  unlimChk.id = "adm-unlim";
  unlimChk.checked = adminFormState.walletUnlimited;
  unlimChk.addEventListener("change", () => {
    adminFormState.walletUnlimited = unlimChk.checked;
    grantIn.disabled = unlimChk.checked;
  });

  const mkLimInput = (id, stateKey) => {
    const inp = el("input", "input");
    inp.type = "text";
    inp.inputMode = "numeric";
    inp.id = id;
    inp.placeholder = "Limitsiz";
    inp.value = adminFormState[stateKey];
    inp.addEventListener("input", () => { adminFormState[stateKey] = inp.value; adminFormState.error = ""; });
    return inp;
  };
  const limDailyIn = mkLimInput("adm-lim-d", "limitDaily");
  const limWeeklyIn = mkLimInput("adm-lim-w", "limitWeekly");
  const limMonthlyIn = mkLimInput("adm-lim-m", "limitMonthly");
  const limYearlyIn = mkLimInput("adm-lim-y", "limitYearly");

  const hasAnyNewLim = Boolean(adminFormState.limitDaily || adminFormState.limitWeekly || adminFormState.limitMonthly || adminFormState.limitYearly);
  const limitsDetails = el("details", "sub-details",
    el("summary", "", el("span", "", "Harcama limitleri (isteğe bağlı)"), el("span", "soft", hasAnyNewLim ? "Ayarlı" : "Limitsiz")),
    el("div", "sub-body",
      el("div", "split-2",
        el("div", "field", mkLabel("adm-lim-d", "Günlük (TL)"), limDailyIn),
        el("div", "field", mkLabel("adm-lim-w", "Haftalık (TL)"), limWeeklyIn),
        el("div", "field", mkLabel("adm-lim-m", "Aylık (TL)"), limMonthlyIn),
        el("div", "field", mkLabel("adm-lim-y", "Yıllık (TL)"), limYearlyIn)
      )
    )
  );
  if (hasAnyNewLim) limitsDetails.open = true;

  const form = el(
    "form",
    "",
    el("div", "field", mkLabel("adm-email", "Kullanıcı Adı"), emailIn),
    el("div", "field",
      mkLabel("adm-pass", "Şifre"),
      el("div", "pass-wrap",
        passIn,
        btn(
          svgIcon(adminFormState.showPass ? "ico-eye-off" : "ico-eye"),
          "pass-toggle",
          () => {
            adminFormState.showPass = !adminFormState.showPass;
            draw();
          },
          {
            "aria-pressed": adminFormState.showPass,
            "aria-label": adminFormState.showPass ? "Şifreyi gizle" : "Şifreyi göster",
            title: adminFormState.showPass ? "Şifreyi gizle" : "Şifreyi göster",
          }
        )
      )
    ),
    el("div", "field", mkLabel("adm-name", "Ad (isteğe bağlı)"), nameIn),
    el("div", "field",
      el("label", "", "Yetki"),
      el("div", "pill-row",
        btn("Üye", "pill", () => { adminFormState.role = "member"; draw(); }, { "aria-pressed": adminFormState.role === "member" }),
        btn("Yönetici", "pill", () => { adminFormState.role = "admin"; draw(); }, { "aria-pressed": adminFormState.role === "admin" })
      )
    ),
    el("div", "field",
      mkLabel("adm-grant", "Başlangıç sanal kasası (TL)"),
      grantIn,
      el("label", "check-row", unlimChk, el("span", "", "Sınırsız kasa"))
    ),
    limitsDetails,
    btn(adminFormState.busy ? "Ekleniyor…" : "Üye Ekle", "btn primary", null, {
      type: "submit",
      disabled: adminFormState.busy,
      style: "width:100%",
    }),
    el("div", "form-error", adminFormState.error)
  );
  form.noValidate = true;
  form.method = "post";
  form.addEventListener("submit", handleAddMember);
  const errEl = form.querySelector(".form-error");
  errEl.setAttribute("role", "status");
  errEl.setAttribute("aria-live", "polite");

  const addCard = el(
    "div",
    "card coupon sticky-col",
    el("h2", "", "Yeni Üye Ekle"),
    el("p", "soft", "Yeni üyeler varsayılan 1.000 TL sanal kasa ile başlar; tutar ve dönem limitlerini buradan veya sonradan değiştirebilirsiniz."),
    form
  );

  const listCard = el("div", "card coupon", el("h2", "", `Kayıtlı Üyeler (${membersList.length})`));
  if (!membersList.length) {
    listCard.append(el("div", "soft", "Henüz üye listesi yüklenmedi."));
  } else {
    for (const m of membersList) {
      const isSelf = currentUser && m.uid === currentUser.uid;
      const kasaTxt = m.wallet_unlimited
        ? "Kasa: Sınırsız"
        : `Verilen kasa: ${whole.format(Number(m.wallet_granted_tl ?? 0))} TL`;
      const limTxt = formatLimitSummary(m.limits);
      listCard.append(
        el("div", "bet",
          el("div", "top",
            el("div", "member-row",
              el("div", "mini-avatar", initialsOf(m.name, m.email)),
              el("div", "",
                el("div", "row",
                  el("b", "", m.name || displayUsername(m.email)),
                  el("span", m.role === "admin" ? "badge accent" : "badge", m.role === "admin" ? "Yönetici" : "Üye"),
                  el("span", m.active ? "res win" : "res lose", m.active ? "Aktif" : "Pasif")
                ),
                el("div", "who", `${displayUsername(m.email)} · ${formatTrTimestamp(m.createdAt)}`),
                el("div", "who", `${kasaTxt}${limTxt !== "Limitsiz" ? ` · Limit: ${limTxt}` : ""}`)
              )
            ),
            el("div", "row",
              btn("Kasa / Limit", "btn sm", () => openWalletModal(m)),
              isSelf ? el("span", "badge", "Siz") : btn(
                adminFormState.togglingUid === m.uid ? "…" : (m.active ? "Pasif Yap" : "Etkinleştir"),
                m.active ? "btn sm danger" : "btn sm",
                () => toggleMemberActive(m),
                { disabled: adminFormState.togglingUid !== null }
              )
            )
          )
        )
      );
    }
  }

  parts.push(el("div", "split-workspace", addCard, listCard));
  return parts;
}

// ---------------------------------------------------------------- ana çizim & zamanlayıcı
const nextRace = () => (data?.races || []).find((r) => startMs(r.post) > Date.now());

function renderProGateCard(title, desc) {
  return el("div", "card coupon",
    el("h2", "", title),
    el("p", "soft", desc),
    el("div", "row",
      btn("KENTER Pro’yu İncele", "btn primary", openPaywallModal),
      !currentUser ? btn("Giriş Yap", "btn", () => openAuthModal("Mevcut hesabınızla giriş yapın.")) : null
    )
  );
}

function updateStatusLine() {
  if (!data) {
    statusEl.hidden = false;
    statusEl.textContent = "Günün bülteni yükleniyor…";
    return;
  }
  statusEl.hidden = false;
  statusEl.textContent =
    `${trDate(data.date)} · Güncelleme ${(data.generated_at || "").slice(11, 16)}` +
    (failed ? " · Bağlantı sorunu, tekrar denenecek" : "");
}

function draw() {
  appEl.replaceChildren();
  updateHeaderControls();
  if (!data) {
    navSlot.hidden = true;
    navSlot.replaceChildren();
    appEl.append(el("div", "section-wrap card coupon soft", "Günün verisi yükleniyor…"));
    return;
  }

  // Eski sekme isimlerini yeni 4 sekmeye eşle
  if (tab === "altili") { tab = "ready"; readyKind = "altili"; }
  else if (tab === "multi") { tab = "ready"; readyKind = "multi"; }
  else if (tab === "my") { tab = "karne"; karneView = "my"; }

  const tabs = [
    ["races", "Bülten", "ico-bulletin"],
    ["ready", "Hazır Kupon", "ico-ticket"],
    ["builder", "Kupon Yap", "ico-builder"],
    ["karne", "Karnem", "ico-chart"],
  ];
  const nav = el("nav", "tabs");
  for (const [key, label, ico] of tabs) {
    const b = btn([svgIcon(ico, "nav-ico"), el("span", "", label)], "", () => { tab = key; draw(); updateTimers(); }, {
      "aria-selected": tab === key,
    });
    nav.append(b);
  }
  navSlot.hidden = false;
  navSlot.replaceChildren(nav);

  // Sıradaki Koşu Hero kartı YALNIZ Bülten (races) sekmesinde gösterilir
  if (tab === "races") {
    if (data.date !== today()) {
      appEl.append(el("div", "banner", `Bugünün kuponları henüz hazır değil (genellikle 10:40 civarında gelir). Aşağıda ${trDate(data.date)} günü ve sonuçları var.`));
    } else {
      const ready = (data.altili || []).length || (data.multi || []).length || (data.races || []).some((r) => (r.morning || []).length);
      if (!ready && Date.now() < Date.parse(`${data.date}T12:00:00+03:00`)) {
        appEl.append(el("div", "banner", "Sabah kuponları hazırlanıyor, genellikle 10:40 civarında gelir."));
      }
      const next = nextRace();
      if (next) {
        appEl.append(el("section", "card hero",
          el("div", "hero-head",
            el("div", "soft", `Sıradaki koşu · ${next.post} · ${raceName(next)}`),
            timer(next.post, "count")
          ),
          ...raceBody(next)
        ));
      } else {
        appEl.append(el("div", "banner", "Bugün başlayacak koşu kalmadı."));
      }
    }
  }

  const content = el("div", "section-wrap");
  if (tab === "races") {
    const allRaces = (data.races || []).map(effectiveRace);
    const opps = collectValueOpportunities(allRaces);
    const oppMap = new Map(opps.map((o) => [o.race.id, o]));
    content.append(renderValueShowcase(opps));

    const cities = [...new Set(allRaces.map((r) => r.city).filter(Boolean))];
    if (racesCity !== "all" && !cities.includes(racesCity)) racesCity = "all";

    if (allRaces.length) {
      const toolbar = el("div", "races-toolbar");
      if (cities.length > 1) {
        toolbar.append(
          el("div", "pill-row",
            btn(`Tüm Hipodromlar (${allRaces.length})`, "pill", () => { racesCity = "all"; draw(); }, { "aria-pressed": racesCity === "all" }),
            ...cities.map((c) => {
              const cnt = allRaces.filter((r) => r.city === c).length;
              return btn(`${c} (${cnt})`, "pill", () => { racesCity = c; draw(); }, { "aria-pressed": racesCity === c });
            })
          )
        );
      }
      toolbar.append(
        el("div", "pill-row",
          btn(`Tümü`, "pill", () => { racesFilter = "all"; draw(); }, { "aria-pressed": racesFilter === "all" }),
          btn(`Değer Fırsatları (${opps.length})`, "pill", () => { racesFilter = "value"; draw(); }, { "aria-pressed": racesFilter === "value" }),
          btn("Bitmişleri gizle", "pill", () => { hideFinishedRaces = !hideFinishedRaces; draw(); }, { "aria-pressed": hideFinishedRaces })
        )
      );
      content.append(toolbar);
    }

    const visible = allRaces.filter((r) => {
      if (racesCity !== "all" && r.city !== racesCity) return false;
      if (racesFilter === "value" && !(r.star || oppMap.has(r.id))) return false;
      if (hideFinishedRaces && ((r.result || []).length || (data?.date && isCouponClosed(data.date, r.post)))) return false;
      return true;
    });
    const cards = visible.map((r) => raceCard(r, oppMap));
    content.append(
      cards.length
        ? el("div", "grid-2", ...cards)
        : el("div", "card coupon soft",
            racesFilter === "value"
              ? "Bu filtrede değer fırsatı çıkan koşu yok."
              : hideFinishedRaces
                ? "Açık koşu kalmadı."
                : "Henüz koşu yok."
          )
    );
  } else if (tab === "ready") {
    if (!isProUser()) {
      content.append(renderProGateCard(
        "Hazır Altılı & Çoklu Kuponlar",
        "KENTER Modeli ile bütçeye göre oluşturulan otomatik Altılı ve Çoklu kupon önerileri KENTER Pro abonelerine açıktır."
      ));
    } else {
      const altiliList = data.altili || [];
      const multiList = data.multi || [];
      const activeList = readyKind === "altili" ? altiliList : multiList;
      const cities = [...new Set(activeList.map((c) => c.city).filter(Boolean))];
      if (readyCity !== "all" && !cities.includes(readyCity)) readyCity = "all";

      content.append(
        el("div", "karne-toolbar",
          el("div", "seg-switch",
            btn(`Altılı (${altiliList.length})`, "", () => { readyKind = "altili"; readyCity = "all"; draw(); }, { "aria-pressed": readyKind === "altili" }),
            btn(`Çoklu (${multiList.length})`, "", () => { readyKind = "multi"; readyCity = "all"; draw(); }, { "aria-pressed": readyKind === "multi" })
          ),
          cities.length > 1
            ? el("div", "pill-row",
                btn("Tümü", "pill", () => { readyCity = "all"; draw(); }, { "aria-pressed": readyCity === "all" }),
                ...cities.map((c) => btn(c, "pill", () => { readyCity = c; draw(); }, { "aria-pressed": readyCity === c }))
              )
            : null
        )
      );

      const shown = readyCity === "all" ? activeList : activeList.filter((c) => c.city === readyCity);
      const cards = shown.map((c) =>
        readyKind === "altili"
          ? couponCard(c, `Altılı (${c.cost} TL)`, true)
          : couponCard(c, `${c.name} (${c.combos} komb.)`, false)
      );
      (data.late || [])
        .filter((c) => startMs(c.post) > Date.now() && (readyCity === "all" || c.city === readyCity))
        .forEach((c) => cards.push(el("div", "card coupon soft", `${c.city} kuponları ilk koşudan yaklaşık 1 saat önce gelecek (${c.at} civarı).`)));
      content.append(
        cards.length
          ? el("div", "grid-2", ...cards)
          : el("div", "card coupon soft", readyKind === "altili" ? "Henüz altılı kuponu yok." : "Henüz çoklu kupon yok.")
      );
    }
  } else if (tab === "builder") {
    if (!isProUser()) {
      content.append(renderProGateCard(
        "Kupon Yap · Akıllı Bütçe Dağıtıcı",
        "Banko/Hepsi kilidi, Misli, otomatik bütçe optimizasyonu ve tekil bahis kurucusu KENTER Pro abonelerine açıktır."
      ));
    } else {
      content.append(...renderBuilderTab());
    }
  } else if (tab === "admin" && isLegacyMember && currentMember?.role === "admin") {
    content.append(...renderAdminTab());
  } else {
    content.append(...autoScorecard());
  }

  appEl.append(content);
  updateTimers();
  updateStatusLine();
}

function updateTimers() {
  const now = Date.now();
  document.querySelectorAll("[data-post]").forEach((e) => {
    const t = startMs(e.dataset.post);
    e.textContent = Number.isNaN(t) ? "" : t > now ? left(t - now) : "sonuç bekleniyor";
  });
  document.querySelectorAll("[data-start]").forEach((e) => {
    e.classList.toggle("started", startMs(e.dataset.start) <= now);
  });
}

function tick(forceDraw = false) {
  if (!data) return;
  const next = data.date === today() ? nextRace() : null;
  const key = `${data.generated_at}|${today()}|${next ? next.id : ""}`;
  if (forceDraw || (key !== drawnKey && tab !== "builder" && tab !== "admin")) {
    drawnKey = key;
    draw();
  } else {
    updateTimers();
    updateStatusLine();
  }
}
