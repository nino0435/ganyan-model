import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { HttpsError, onCall, onRequest } from "firebase-functions/v2/https";
import { onDocumentWritten } from "firebase-functions/v2/firestore";
import {
  MOBILE_DAILY_UNLOCK_LIMIT,
  WEB_DAILY_UNLOCK_LIMIT,
  evaluateUnlockQuota,
  mapRevenueCatEvent,
  parseUnlockCustomData,
  timingSafeSecretMatch,
  verifyAdMobEcdsaSignature,
} from "./unlock_logic.js";

initializeApp();
const db = getFirestore();
const auth = getAuth();
const messaging = getMessaging();

const REGION = "europe-west1";
const MAX_INSTANCES = 3; // Blaze maliyet güvenlik tavanı

let cachedAdMobKeys = null;
let cachedAdMobKeysAt = 0;

async function getAdMobVerifierKeys() {
  if (cachedAdMobKeys && Date.now() - cachedAdMobKeysAt < 3600_000) {
    return cachedAdMobKeys;
  }
  const resp = await fetch("https://gstatic.com/admob/reward/verifier-keys.json");
  if (!resp.ok) throw new Error(`AdMob verifier keys HTTP ${resp.status}`);
  const data = await resp.json();
  const map = {};
  for (const item of data.keys || []) {
    if (item.keyId != null && item.pem) map[String(item.keyId)] = item.pem;
  }
  cachedAdMobKeys = map;
  cachedAdMobKeysAt = Date.now();
  return map;
}

async function grantRaceUnlock({ uid, raceId, date, source, limit, quotaField }) {
  const unlockRef = db.doc(`users/${uid}/unlocks/${raceId}`);
  const quotaRef = db.doc(`users/${uid}/daily_quota/${date}`);

  return db.runTransaction(async (tx) => {
    const [unlockSnap, quotaSnap] = await Promise.all([tx.get(unlockRef), tx.get(quotaRef)]);
    const usedToday = Number(quotaSnap.data()?.[quotaField] || 0);
    const decision = evaluateUnlockQuota({
      alreadyUnlocked: unlockSnap.exists,
      usedToday,
      limit,
    });
    if (!decision.allowed) {
      return { granted: false, remaining: 0 };
    }
    if (!unlockSnap.exists) {
      tx.set(unlockRef, {
        date,
        race_id: raceId,
        source,
        created_at: FieldValue.serverTimestamp(),
      });
    }
    if (decision.consumeQuota) {
      tx.set(
        quotaRef,
        { [quotaField]: usedToday + 1, updated_at: FieldValue.serverTimestamp() },
        { merge: true }
      );
    }
    return { granted: true, remaining: decision.remaining };
  });
}

/**
 * 1. Mobil Ödüllü Video Reklam SSV Doğrulama (AdMob / AppLovin B Planı)
 */
export const verifyAdUnlock = onRequest(
  { region: REGION, maxInstances: MAX_INSTANCES },
  async (req, res) => {
    if (req.method !== "GET") {
      res.status(405).send("Method Not Allowed");
      return;
    }
    const provider = String(req.query.provider || "admob");
    const parsed = parseUnlockCustomData(req.query.custom_data);
    if (!parsed) {
      res.status(400).send("Invalid custom_data");
      return;
    }

    let verified = false;
    if (provider === "applovin") {
      const secret = process.env.APPLOVIN_S2S_SECRET || "";
      verified = Boolean(secret) && timingSafeSecretMatch(req.query.secret, secret);
    } else {
      const keyId = String(req.query.key_id || "");
      const sig = String(req.query.signature || "");
      const rawQuery = req.originalUrl.includes("?") ? req.originalUrl.split("?")[1] : "";
      const keys = await getAdMobVerifierKeys();
      verified = verifyAdMobEcdsaSignature(rawQuery, sig, keys[keyId]);
    }

    if (!verified) {
      res.status(403).send("Invalid signature");
      return;
    }

    const result = await grantRaceUnlock({
      ...parsed,
      source: provider === "applovin" ? "applovin_s2s" : "admob_ssv",
      limit: MOBILE_DAILY_UNLOCK_LIMIT,
      quotaField: "mobile_unlocks",
    });

    if (!result.granted) {
      res.status(429).send("Daily mobile unlock quota exceeded");
      return;
    }
    res.status(200).json({ ok: true, remaining: result.remaining });
  }
);

/**
 * 2. Web Günlük 1 Ücretsiz Önizleme
 */
export const claimWebPreview = onCall(
  { region: REGION, maxInstances: MAX_INSTANCES },
  async (request) => {
    if (!request.auth?.uid) {
      throw new HttpsError("unauthenticated", "Giriş yapmanız gerekiyor.");
    }
    const raceId = String(request.data?.raceId || "").trim();
    const date = String(request.data?.date || "").trim();
    const parsed = parseUnlockCustomData(`${request.auth.uid}|${raceId}|${date}`);
    if (!parsed) {
      throw new HttpsError("invalid-argument", "Geçersiz koşu bilgisi.");
    }

    const result = await grantRaceUnlock({
      ...parsed,
      source: "web_preview",
      limit: WEB_DAILY_UNLOCK_LIMIT,
      quotaField: "web_unlocks",
    });
    if (!result.granted) {
      throw new HttpsError(
        "resource-exhausted",
        "Günlük web önizleme hakkınız doldu. Mobil uygulamada reklam izleyerek veya KENTER Pro ile açabilirsiniz."
      );
    }
    return { ok: true, remaining: result.remaining };
  }
);

/**
 * 3. RevenueCat Abonelik Senkron Webhook'u -> Firestore + Auth Custom Claim
 */
export const revenuecatWebhook = onRequest(
  { region: REGION, maxInstances: MAX_INSTANCES, secrets: ["REVENUECAT_WEBHOOK_AUTH"] },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }
    const expectedAuth = process.env.REVENUECAT_WEBHOOK_AUTH || "";
    const providedAuth = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!expectedAuth || !timingSafeSecretMatch(providedAuth, expectedAuth)) {
      res.status(401).send("Unauthorized");
      return;
    }

    const mapped = mapRevenueCatEvent(req.body?.event);
    if (!mapped) {
      res.status(200).json({ ignored: true });
      return;
    }

    await db.doc(`entitlements/${mapped.uid}`).set(
      {
        pro: mapped.pro,
        source: mapped.source,
        product_id: mapped.productId,
        expires_at_ms: mapped.expiresAtMs,
        last_event: mapped.eventType,
        updated_at: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    try {
      const userRecord = await auth.getUser(mapped.uid);
      const prevClaims = userRecord.customClaims || {};
      await auth.setCustomUserClaims(mapped.uid, { ...prevClaims, pro: mapped.pro });
    } catch {
      // Kullanıcı henüz silinmişse sessiz geç
    }

    res.status(200).json({ ok: true, uid: mapped.uid, pro: mapped.pro });
  }
);

/**
 * 4. 7 Dakika Kala Canlı Değer Fırsatı Push Bildirimi (KENTER Pro)
 */
export const notifyLiveValue = onDocumentWritten(
  { document: "feeds/latest", region: REGION, maxInstances: 2 },
  async (event) => {
    const rawJson = event.data?.after?.data()?.payload_json;
    if (!rawJson) return;

    let feed;
    try {
      feed = JSON.parse(rawJson);
    } catch {
      return;
    }

    const starRaces = (feed.races || []).filter((r) => r.star && !(r.result || []).length);
    for (const r of starRaces) {
      const sentRef = db.doc(`push_sent/${r.id}`);
      const already = await sentRef.get();
      if (already.exists) continue;

      await sentRef.set({ race_id: r.id, city: r.city, sent_at: FieldValue.serverTimestamp() });
      await messaging.send({
        topic: "pro_live_value",
        notification: {
          title: `Canlı Değer · ${r.city} ${r.no}. Koşu`,
          body: `${r.post || ""} koşusu için KENTER canlı değer sinyali teyit edildi.`,
        },
        data: {
          raceId: String(r.id),
          city: String(r.city || ""),
          no: String(r.no || ""),
        },
      });
    }
  }
);
