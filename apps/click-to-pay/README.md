# Click to Pay with Gr4vy

A React sample of Click to Pay with Gr4vy's Secure Fields, in three layouts. It is the sample for the [Click to Pay guides](https://docs.gr4vy.com/guides/features/click-to-pay/overview).

- [Inline](src/flows/inline/README.md)
- [Overlay](src/flows/overlay/README.md)
- [Action sheet](src/flows/action-sheet/README.md)

The flow:

1. The app's server creates a checkout session (`server/api.ts`).
2. The page loads Secure Fields and Click to Pay with the session ID. The buyer picks a Click to Pay card, or enters a card in the same form. The other payment methods on the page are placeholders.
3. The app's server creates a transaction with the checkout session, and the page shows the result.

Only the server holds your private key. The browser gets the session ID and the transaction result.

> [!IMPORTANT]
> This is sample code, not a production service: its routes check no caller. Use it to learn the flow and to test against a sandbox.

## Requirements

- Node.js 22 or later.
- A Gr4vy sandbox instance with Click to Pay set up, and a card connection. See [Set up Click to Pay](https://docs.gr4vy.com/guides/features/click-to-pay/setup).
- A Gr4vy API key. Create it in the dashboard under **Integrations > API Keys**, and keep its private key.

## Configure

1. Get the code. This sample is one folder of the [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs) repository, and it runs on its own:

   ```bash
   git clone https://github.com/gr4vy/samples-docs.git
   cd samples-docs/apps/click-to-pay
   npm install
   ```

2. Save your private key as `private_key.pem` in this folder.
3. Copy `.env.example` to `.env`, and set:

| Variable                    | Value                                                                          |
| --------------------------- | ------------------------------------------------------------------------------ |
| `VITE_GR4VY_ID`             | Your Gr4vy instance ID.                                                        |
| `VITE_GR4VY_ENVIRONMENT`    | `sandbox` or `production`.                                                     |
| `GR4VY_MERCHANT_ACCOUNT_ID` | Your merchant account ID, `default` if you have one. Only the server reads it. |
| `VITE_SRC_DPA_ID`           | Optional. Your Click to Pay digital payment application (DPA) ID.              |
| `VITE_DPA_NAME`             | Optional. Your Click to Pay DPA name.                                          |

Variables that start with `VITE_` are built into the page, so none of them holds a secret. Both `.env` and `private_key.pem` are gitignored.

## Run

```bash
npm run dev
```

Open <http://localhost:5173>.

| Command           | What it does                                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`     | Runs the sample on `http://localhost:5173`.                                                                                |
| `npm run build`   | Builds the sample.                                                                                                         |
| `npm run preview` | Serves the build, with the same server routes.                                                                             |
| `npm run check`   | Installs from the lockfile, audits the dependencies, lints, checks formatting, builds and runs the smoke test, as CI does. |

## How it's built

The server routes are a small Vite plugin in `server/api.ts`, so `npm run dev` and `npm run preview` serve both the page and the API. In your own app, put the same two calls in your server: create a checkout session, then create a transaction with `{ method: "checkout-session", id }` as its payment method.

## Questions

For questions about Gr4vy, contact your Gr4vy account team or see the [Gr4vy docs](https://docs.gr4vy.com/guides/features/click-to-pay/overview). To report a problem with this sample, open an issue in [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs/issues).

## License

[MIT](LICENSE)
