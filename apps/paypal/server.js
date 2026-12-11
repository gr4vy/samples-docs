// Minimal Express server for the Gr4vy + PayPal *standalone* session sample.
//
// The point of this sample: render the PayPal Smart Button on page load with
// ZERO transactions created. The transaction (and PayPal order) is created
// lazily, only when the buyer clicks, inside PayPal's createOrder callback.
//
// Three responsibilities:
//   1. Serve the static checkout page from /public.
//   2. GET  /paypal-session   -> standalone PayPal session (no transaction).
//   3. POST /transactions     -> create the transaction lazily on click,
//      GET  /transactions/:id -> fetch its status on return.
//
// The standalone session endpoint (POST /payment-services/{id}/sessions)
// requires a full Gr4vy bearer token (scope transactions.write), so — unlike
// the per-transaction session endpoint — it must be called server-side where
// the private key lives. We proxy it through the Gr4vy SDK.

import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Gr4vy, withToken } from "@gr4vy/sdk";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// --- Config ---------------------------------------------------------------
// config.json (gitignored) wins; config.example.json is the committed default
// so the sample boots out of the box.
const cfgPath = fs.existsSync(path.join(__dirname, "config.json"))
  ? path.join(__dirname, "config.json")
  : path.join(__dirname, "config.example.json");
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));

const apiUrl =
  cfg.server === "production"
    ? `https://api.${cfg.gr4vyId}.gr4vy.app`
    : `https://api.sandbox.${cfg.gr4vyId}.gr4vy.app`;

// --- Gr4vy SDK client -----------------------------------------------------
// `withToken` signs a JWT from the private key on each request. serverURL
// takes the already-resolved apiUrl directly, so this one client works the
// same way for sandbox and production.
const gr4vy = new Gr4vy({
  serverURL: apiUrl,
  merchantAccountId: cfg.merchantAccountId,
  bearerAuth: withToken({
    privateKey: fs.readFileSync(cfg.privateKeyPath, "utf8"),
  }),
});

// --- HTTP server ----------------------------------------------------------
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Tells the client which Gr4vy API base URL to call directly for the
// frontend-only per-transaction session endpoint (used in createOrder).
app.get("/config", (_req, res) => {
  res.json({ apiUrl });
});

// Standalone PayPal session — returns the connector-held clientId and
// merchantId WITHOUT creating a transaction or calling PayPal. This is what
// lets the button render on page load with no side effects. The client picks
// currency, intent, and funding source itself when loading the SDK.
app.get("/paypal-session", async (_req, res) => {
  try {
    const session = await gr4vy.paymentServices.session({}, cfg.paymentServiceId);
    // session.responseBody is { clientId, merchantId } — no orderId.
    res.json(session.responseBody ?? {});
  } catch (err) {
    console.error("paymentServices.session failed:", err);
    res.status(500).json({ error: String(err?.message ?? err) });
  }
});

// Create a PayPal transaction in direct/web integration mode. Called lazily
// from the browser when the buyer clicks the button. Returns the transaction
// id and a short-lived sessionToken the browser uses to fetch the
// per-transaction session (orderId + default_completion_url) directly from
// the Gr4vy API.
// The price is set here, not by the browser, so a buyer can't change it. The
// browser only says which intent it loaded the PayPal SDK with.
const ITEM = { amount: 1299, currency: "USD", country: "US" };

app.post("/transactions", async (req, res) => {
  const { amount, currency, country } = ITEM;
  const intent = req.body?.intent === "authorize" ? "authorize" : "capture";
  try {
    const tx = await gr4vy.transactions.create({
      amount,
      currency,
      country,
      // Mirror the intent the client loaded the SDK with: PayPal rejects an
      // order whose intent differs from the SDK's.
      intent,
      integrationClient: "web",
      // The same PayPal connection the standalone session came from, so the
      // order belongs to the clientId the button was rendered with.
      paymentServiceId: cfg.paymentServiceId,
      paymentMethod: {
        method: "paypal",
        country,
        currency,
        // Where Gr4vy will send the buyer after the PayPal flow completes.
        redirectUrl: `http://localhost:${cfg.port}/?return=1`,
      },
    });
    res.json({ transactionId: tx.id, sessionToken: tx.sessionToken });
  } catch (err) {
    console.error("transactions.create failed:", err);
    res.status(500).json({ error: String(err?.message ?? err) });
  }
});

// Look up a transaction's latest status, used by the page to display the
// result after the buyer returns from PayPal.
app.get("/transactions/:id", async (req, res) => {
  try {
    const tx = await gr4vy.transactions.get(req.params.id);
    res.json({ id: tx.id, status: tx.status, method: tx.method });
  } catch (err) {
    console.error("transactions.get failed:", err);
    res.status(500).json({ error: String(err?.message ?? err) });
  }
});

// Bound to localhost: these routes use your private key and check no caller.
app.listen(cfg.port, "localhost", () => {
  console.log(`Sample listening on http://localhost:${cfg.port}`);
  console.log(`Using Gr4vy API at ${apiUrl} (merchant=${cfg.merchantAccountId})`);
});
