#!/usr/bin/env node
/**
 * Does what Embed does in the buyer's browser when they pay with a test card:
 * sends the card to the checkout session in the token, then creates the
 * transaction with the token. Prints the transaction ID.
 *
 * Usage: node scripts/pay-with-embed.mjs <embed-token>
 * Environment: GR4VY_ID (sandbox instance ID), GR4VY_MERCHANT_ACCOUNT_ID (default: default)
 */

const [token] = process.argv.slice(2);
const host = `https://api.sandbox.${process.env.GR4VY_ID}.gr4vy.app`;
const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
const session = claims.checkout_session_id;
if (!session) throw new Error("The token has no checkout_session_id.");

const call = async (method, path, body, headers = {}) => {
  const res = await fetch(`${host}${path}`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
};

await call("PUT", `/checkout/sessions/${session}/fields`, {
  payment_method: { method: "card", number: "4111111111111111", expiration_date: "12/30", security_code: "123" },
});

const transaction = await call(
  "POST",
  "/transactions",
  {
    amount: claims.embed.amount,
    currency: claims.embed.currency,
    country: "AU",
    payment_method: { method: "checkout-session", id: session },
  },
  { authorization: `Bearer ${token}`, "x-gr4vy-merchant-account-id": process.env.GR4VY_MERCHANT_ACCOUNT_ID || "default" },
);

console.log(transaction.id);
