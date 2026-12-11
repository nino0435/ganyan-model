import crypto from "node:crypto";

export const MOBILE_DAILY_UNLOCK_LIMIT = 3;
export const WEB_DAILY_UNLOCK_LIMIT = 1;

/**
 * Parses `uid|raceId|YYYY-MM-DD` customData payload from AdMob SSV or Web preview requests.
 */
export function parseUnlockCustomData(raw) {
  const parts = String(raw || "").split("|");
  if (parts.length !== 3) return null;
  const [uid, raceId, date] = parts.map((s) => s.trim());
  if (!uid || uid.length > 128 || /\s/.test(uid)) return null;
  if (!raceId || raceId.length > 64 || /\s/.test(raceId)) return null;
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.test(date)) return null;
  if (!raceId.startsWith(`${date}_`)) return null;
  return { uid, raceId, date };
}

/**
 * Extracts the exact UTF-8 byte message signed by Google AdMob SSV:
 * all query string content before `&signature=` (per Google AdMob SSV specification).
 */
export function extractAdMobSignedMessage(rawQuery) {
  const q = String(rawQuery || "").replace(/^\?/, "");
  const idx = q.indexOf("&signature=");
  if (idx <= 0) return null;
  return decodeURIComponent(q.slice(0, idx).replace(/\+/g, " "));
}

/**
 * Verifies Google AdMob SSV ECDSA-SHA256 signature against a PEM public key.
 */
export function verifyAdMobEcdsaSignature(rawQuery, signatureBase64Url, pemPublicKey) {
  const msg = extractAdMobSignedMessage(rawQuery);
  if (!msg || !signatureBase64Url || !pemPublicKey) return false;
  try {
    const sig = Buffer.from(
      String(signatureBase64Url).replace(/-/g, "+").replace(/_/g, "/"),
      "base64"
    );
    const verifier = crypto.createVerify("SHA256");
    verifier.update(msg, "utf8");
    verifier.end();
    return verifier.verify(pemPublicKey, sig);
  } catch {
    return false;
  }
}

/**
 * Constant-time bearer/secret comparison for RevenueCat & AppLovin S2S webhooks.
 */
export function timingSafeSecretMatch(provided, expected) {
  const a = Buffer.from(String(provided || ""), "utf8");
  const b = Buffer.from(String(expected || ""), "utf8");
  if (!a.length || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Evaluates whether a quota-gated unlock can be granted inside a Firestore transaction.
 * Idempotent: if already unlocked, grants access without consuming extra quota.
 */
export function evaluateUnlockQuota({ alreadyUnlocked, usedToday, limit }) {
  if (alreadyUnlocked) {
    return { allowed: true, consumeQuota: false, remaining: Math.max(0, limit - usedToday) };
  }
  if (usedToday >= limit) {
    return { allowed: false, consumeQuota: false, remaining: 0 };
  }
  return { allowed: true, consumeQuota: true, remaining: Math.max(0, limit - usedToday - 1) };
}

/**
 * Maps a RevenueCat webhook event payload into normalized KENTER entitlement state.
 */
export function mapRevenueCatEvent(event, nowMs = Date.now()) {
  if (!event || !event.app_user_id) return null;
  const uid = String(event.app_user_id).trim();
  if (!uid || uid.startsWith("$RCAnonymousID:")) return null;

  const entitlements = Array.isArray(event.entitlement_ids) ? event.entitlement_ids : [];
  const hasProEntitlement = entitlements.includes("pro") || event.entitlement_id === "pro";
  const expiresAtMs = typeof event.expiration_at_ms === "number" ? event.expiration_at_ms : null;
  const type = String(event.type || "").toUpperCase();

  let pro = false;
  if (type === "EXPIRATION") {
    pro = false;
  } else if (type === "CANCELLATION" || type === "BILLING_ISSUE") {
    pro = hasProEntitlement && expiresAtMs !== null && expiresAtMs > nowMs;
  } else if (
    type === "INITIAL_PURCHASE" ||
    type === "RENEWAL" ||
    type === "NON_RENEWING_PURCHASE" ||
    type === "UNCANCELLATION" ||
    type === "PRODUCT_CHANGE"
  ) {
    pro = hasProEntitlement && (expiresAtMs === null || expiresAtMs > nowMs);
  } else {
    pro = hasProEntitlement && (expiresAtMs === null || expiresAtMs > nowMs);
  }

  const store = String(event.store || "").toUpperCase();
  const source = store === "APP_STORE" ? "apple" : store === "PLAY_STORE" ? "google" : "store";

  return {
    uid,
    pro,
    source,
    productId: event.product_id ? String(event.product_id) : null,
    expiresAtMs,
    eventType: type,
  };
}
