# Paze with Gr4vy

A Next.js sample of a Paze checkout through Gr4vy, on the web and in a simulated mobile flow. Paze is the US bank-led digital wallet from Early Warning Services (EWS). It is the sample for the [Paze guides](https://docs.gr4vy.com/guides/features/paze/overview).

The web flow:

1. Calls `POST /digital-wallets/paze/session` on Gr4vy to fetch the merchant
   `id`, `name`, and `profileId` for the Paze JS SDK.
2. Loads the Paze JS SDK, initialises it with those values, and renders a
   `<paze-button>`.
3. On click, runs `paze.checkout()` then `paze.complete()`. The opaque
   token returned from `complete()` is sent to `POST /transactions` on
   Gr4vy to create the transaction.

> [!IMPORTANT]
> This is sample code, not a production service: its routes check no caller. Use it to learn the flow and to test against a sandbox.

## Requirements

- Node.js 22 or later.
- A merchant approved by EWS, and a Paze connection on your Gr4vy sandbox. See [Set up Paze](https://docs.gr4vy.com/guides/features/paze/setup).
- A domain registered on that connection, and its merchant category code (MCC).
- A US acquiring connection that accepts network tokens: Paze returns a network token, not a card number.
- A Paze test wallet. Paze issues these, not Gr4vy: ask your Paze onboarding contact.
- A Gr4vy API key. Create it in the dashboard under **Integrations > API Keys**, and keep its private key.

## Configure

1. Get the code. This sample is one folder of the [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs) repository, and it runs on its own:

   ```bash
   git clone https://github.com/gr4vy/samples-docs.git
   cd samples-docs/apps/paze
   npm install
   ```

2. Save your private key as `private_key.pem` in this folder.
3. Copy `config.js.example` to `config.js`, and set:

| Field | Description |
| --- | --- |
| `id` | Your Gr4vy instance ID. |
| `server` | `"sandbox"` or `"production"`. |
| `merchantAccountId` | Your merchant account ID, `"default"` if you have one. |
| `paymentServiceId` | Optional. The connection to send Paze transactions to. Without it, your Flow rules pick one. |
| `amount` | Transaction amount in the smallest currency unit (`5021` is $50.21). |
| `currency` | `"USD"`: Paze transactions settle in US dollars. |
| `merchantDomainName` | A domain registered on your Paze connection. |
| `merchantCategoryCode` | The four-digit MCC on your Paze connection. |
| `appUrl` | Where this app runs, `http://localhost:4000` by default. The mobile flow asks Paze to send the buyer back here. |

Both `config.js` and `private_key.pem` are gitignored.

## Run

```bash
npm run dev
```

Open <http://localhost:4000>.

The Paze button runs only on a domain registered on your Paze connection. To test on another host, such as an [ngrok](https://ngrok.com) address, add that domain on the connection's **Domains** tab, and set `appUrl` to it.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the sample on `http://localhost:4000`. |
| `npm run build` | Builds the sample. |
| `npm run check` | Installs from the lockfile, audits the dependencies, builds and runs the smoke test, as CI does. |

## Architecture

The app exposes two flows via a small nav at the top of every page:

- `/` — **web** flow (Paze JS SDK in-page).
- `/mobile` — **mobile** flow (server-side orchestration + redirect to Paze).

### Web flow (`/`)

- `pages/api/session.js` — server-side. Calls
  `gr4vy.digitalWallets.sessions.paze({ domainName: config.merchantDomainName })`
  via `@gr4vy/sdk`. Returns `{ id, name, profileId }`, which is the exact shape
  Paze's `initialize({ client })` expects.
- `pages/api/transaction.js` — server-side. Calls `gr4vy.transactions.create`
  with `paymentMethod: { method: 'paze', token }` where `token` is the opaque
  token returned by `paze.complete()` (per `PazePaymentMethodCreate` in
  `@gr4vy/sdk`).
- `pages/index.js` — frontend. Fetches the session, dynamically loads the Paze
  SDK script (`checkout.wallet.uat.earlywarning.io` for sandbox or
  `checkout.paze.com` for production), initialises it, wires the
  `<paze-button>` to call `paze.checkout()` then `paze.complete()`, and posts
  the `complete()` response to `/api/transaction`.

### Mobile flow (`/mobile`)

Simulates the native mobile workflow end-to-end against the Gr4vy API:

1. On `/mobile`, pick the **intent** (`REVIEW_AND_PAY` default, or `EXPRESS_CHECKOUT`) and click Start. `POST /api/mobile/start` (server) calls `gr4vy.digitalWallets.sessions.paze({ source: 'mobile', domainName })`, then `gr4vy.digitalWallets.sessions.pazeMobileSessionCreate({ ..., callbackURLScheme: '<appUrl>/paze/return', intent })`. Returns a `pazeCheckoutUrl` + state.
2. The browser redirects to `pazeCheckoutUrl`. State (`accessToken`, `sessionId`, `intent`) is stashed in `sessionStorage`.
3. Paze redirects back to `/paze/return#response=<base64-jwe>`.
4. `pages/paze/return.js` decodes the JWE and POSTs to `/api/mobile/finalize`.
5. `POST /api/mobile/finalize` (server) calls `gr4vy.digitalWallets.sessions.pazeMobileSessionReview` when `intent === 'REVIEW_AND_PAY'`, then `gr4vy.digitalWallets.sessions.pazeMobileSessionComplete`. The opaque `completeResponse` token is sent to `gr4vy.transactions.create` as `paymentMethod: { method: 'paze', token, checkoutToken }`, where `checkoutToken` is the callback JWE (the same value passed as `code` to `/review`).

**Why the URL bar shows `/paze/return:` after the redirect:** Paze treats
`callbackURLScheme` as a URL scheme identifier and appends `:?<query>#<fragment>`
to it verbatim, so passing `http://localhost:4000/paze/return` produces a
landing URL of `http://localhost:4000/paze/return:?status=success#response=…`.
A small Next.js proxy in `proxy.js` (a `rewrites()` config can't express this —
path-to-regexp parses `:` as a parameter prefix) routes the colon-suffixed
path back to `pages/paze/return.js`, so no code in the page itself has to
care about the colon.

**Callback URL:** the server builds it from `appUrl` in `config.js`. If
Paze's sandbox rejects a non-HTTPS callback, expose the dev server with ngrok,
set `appUrl` to that address, and add it to `allowedDevOrigins` in
`next.config.js`.

## Troubleshooting

- **`session 500` in browser console**: check `private_key.pem` exists in this
  folder and is the right key for the Gr4vy ID in `config.js`. Check the dev
  server log for the underlying error.
- **Paze SDK rejects domain**: the current host isn't one of your Paze
  connection's domains. Add it on the connection's **Domains** tab.
- **Transaction errors with `payment_service_id not found`**: the
  `paymentServiceId` in `config.js` doesn't match a configured payment service
  in this Gr4vy environment.
- **Sandbox vs production mismatch**: `config.server` must match the
  environment where your Paze service is configured. The frontend loads the
  matching Paze SDK script based on this field.

## Questions

For questions about Gr4vy, contact your Gr4vy account team or see the [Gr4vy docs](https://docs.gr4vy.com/guides/features/paze/overview). To report a problem with this sample, open an issue in [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs/issues).

## License

[MIT](LICENSE)
