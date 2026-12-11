import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  MOBILE_DAILY_UNLOCK_LIMIT,
  WEB_DAILY_UNLOCK_LIMIT,
  evaluateUnlockQuota,
  extractAdMobSignedMessage,
  mapRevenueCatEvent,
  parseUnlockCustomData,
  timingSafeSecretMatch,
  verifyAdMobEcdsaSignature,
} from "../unlock_logic.js";

test("parseUnlockCustomData validates uid, raceId matching date, and ISO date", () => {
  assert.deepEqual(
    parseUnlockCustomData("user123|2026-12-12_Istanbul_2|2026-12-12"),
    { uid: "user123", raceId: "2026-12-12_Istanbul_2", date: "2026-12-12" }
  );
  assert.equal(parseUnlockCustomData("user123|2026-12-11_Istanbul_2|2026-12-12"), null);
  assert.equal(parseUnlockCustomData("bad"), null);
  assert.equal(parseUnlockCustomData("u|2026-13-01_Ist_1|2026-13-01"), null);
});

test("verifyAdMobEcdsaSignature validates canonical query signed with ECDSA SHA256", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pemPub = publicKey.export({ type: "spki", format: "pem" });

  const prefix = "ad_network=5450213213286189855&ad_unit=123&custom_data=u1%7C2026-12-12_Ist_1%7C2026-12-12&reward_amount=1";
  const decodedMsg = extractAdMobSignedMessage(`${prefix}&signature=abc&key_id=1`);
  const signer = crypto.createSign("SHA256");
  signer.update(decodedMsg, "utf8");
  signer.end();
  const sigB64Url = signer.sign(privateKey).toString("base64url");

  const fullQuery = `${prefix}&signature=${sigB64Url}&key_id=1`;
  assert.equal(verifyAdMobEcdsaSignature(fullQuery, sigB64Url, pemPub), true);
  assert.equal(verifyAdMobEcdsaSignature(`${prefix}&reward_amount=99&signature=${sigB64Url}&key_id=1`, sigB64Url, pemPub), false);
});

test("evaluateUnlockQuota enforces daily cap and idempotency", () => {
  assert.deepEqual(
    evaluateUnlockQuota({ alreadyUnlocked: false, usedToday: 0, limit: MOBILE_DAILY_UNLOCK_LIMIT }),
    { allowed: true, consumeQuota: true, remaining: 2 }
  );
  assert.deepEqual(
    evaluateUnlockQuota({ alreadyUnlocked: true, usedToday: 3, limit: MOBILE_DAILY_UNLOCK_LIMIT }),
    { allowed: true, consumeQuota: false, remaining: 0 }
  );
  assert.deepEqual(
    evaluateUnlockQuota({ alreadyUnlocked: false, usedToday: 1, limit: WEB_DAILY_UNLOCK_LIMIT }),
    { allowed: false, consumeQuota: false, remaining: 0 }
  );
});

test("mapRevenueCatEvent handles purchase, cancellation grace period, expiration, and anonymous rejection", () => {
  const now = 1_700_000_000_000;
  assert.equal(mapRevenueCatEvent({ app_user_id: "$RCAnonymousID:abc", type: "INITIAL_PURCHASE" }, now), null);

  const active = mapRevenueCatEvent({
    app_user_id: "uid_1",
    type: "INITIAL_PURCHASE",
    store: "APP_STORE",
    product_id: "kenter_pro_monthly",
    entitlement_ids: ["pro"],
    expiration_at_ms: now + 86_400_000,
  }, now);
  assert.equal(active.pro, true);
  assert.equal(active.source, "apple");

  const cancelledGrace = mapRevenueCatEvent({
    app_user_id: "uid_1",
    type: "CANCELLATION",
    store: "PLAY_STORE",
    entitlement_ids: ["pro"],
    expiration_at_ms: now + 3_600_000,
  }, now);
  assert.equal(cancelledGrace.pro, true);
  assert.equal(cancelledGrace.source, "google");

  const expired = mapRevenueCatEvent({
    app_user_id: "uid_1",
    type: "EXPIRATION",
    store: "PLAY_STORE",
    entitlement_ids: ["pro"],
    expiration_at_ms: now - 1000,
  }, now);
  assert.equal(expired.pro, false);

  assert.equal(timingSafeSecretMatch("abc", "abc"), true);
  assert.equal(timingSafeSecretMatch("abc", "abd"), false);
});
