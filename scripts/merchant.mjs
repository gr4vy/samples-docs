/**
 * Creates a merchant account with a Card Simulator connection for one run,
 * and deletes it afterwards, as the SDK end-to-end tests do.
 */

import crypto from "node:crypto";

const b64url = (data) => Buffer.from(data).toString("base64url");

const token = (privateKey) => {
  const key = crypto.createPrivateKey(privateKey);
  const { crv, kty, x, y } = key.export({ format: "jwk" });
  const kid = crypto.createHash("sha256").update(JSON.stringify({ crv, kty, x, y })).digest("base64url");
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "ES512", typ: "JWT", kid }));
  const claims = b64url(
    JSON.stringify({ scopes: ["*.read", "*.write"], iat: now, nbf: now, exp: now + 300, jti: crypto.randomUUID(), iss: "gr4vy/samples-docs" }),
  );
  const signature = crypto.sign("sha512", Buffer.from(`${header}.${claims}`), { key, dsaEncoding: "ieee-p1363" });
  return `${header}.${claims}.${b64url(signature)}`;
};

const api = async (id, privateKey, method, path, body, merchantAccountId) => {
  const res = await fetch(`https://api.sandbox.${id}.gr4vy.app${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token(privateKey)}`,
      "content-type": "application/json",
      ...(merchantAccountId && { "x-gr4vy-merchant-account-id": merchantAccountId }),
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok && !(method === "DELETE" && res.status === 404)) {
    throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  }
  return method === "GET" ? res.json() : undefined;
};

export const createMerchant = async (id, privateKey) => {
  const merchantAccountId = `samples-${crypto.randomBytes(6).toString("hex")}`;
  await api(id, privateKey, "POST", "/merchant-accounts", { id: merchantAccountId, display_name: merchantAccountId });
  try {
    await api(
      id,
      privateKey,
      "POST",
      "/payment-services",
      {
        display_name: "Card Simulator",
        payment_service_definition_id: "mock-card",
        fields: [{ key: "merchant_id", value: "test" }],
        accepted_currencies: ["AUD"],
        accepted_countries: ["AU"],
        active: true,
      },
      merchantAccountId,
    );
  } catch (err) {
    await deleteMerchant(id, privateKey, merchantAccountId).catch((cleanup) => {
      err.message += `; and could not delete merchant account ${merchantAccountId}: ${cleanup.message}`;
    });
    throw err;
  }
  return merchantAccountId;
};

export const deleteMerchant = (id, privateKey, merchantAccountId) =>
  api(id, privateKey, "DELETE", `/merchant-accounts/${merchantAccountId}`);

// Deletes the merchant accounts that earlier runs left behind, for example when
// CI cancelled a job. Accounts younger than two hours may belong to a run in
// progress, so they stay.
export const sweepMerchants = async (id, privateKey) => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  const { items } = await api(id, privateKey, "GET", "/merchant-accounts?search=samples-&limit=100");
  const stale = items.filter((m) => m.id.startsWith("samples-") && Date.parse(m.created_at) < cutoff);
  for (const m of stale) await deleteMerchant(id, privateKey, m.id);
  return stale.length;
};
