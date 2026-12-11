# Google Pay with Gr4vy

A Next.js sample of Google Pay on the web through Gr4vy, without Embed. It is the sample for [Google Pay on the web without the SDK](https://docs.gr4vy.com/guides/features/google-pay/web-without-sdk).

1. The server fetches a Google Pay session for your domain (`pages/api/session.js`).
2. The page renders Google's button (`modules/GooglePayButton.js`), and the buyer picks a card.
3. The server creates a transaction with Google's token (`pages/api/transactions/index.js`).
4. If 3-D Secure applies, the page sends the buyer to approve the payment. Gr4vy then sends the buyer back, and the page shows the status (`pages/api/transactions/[id].js`).

Only the server holds your private key, and it sets the price.

> [!IMPORTANT]
> This is sample code, not a production service: its routes check no caller. Use it to learn the flow and to test against a sandbox.

## Requirements

- Node.js 22 or later.
- A Gr4vy sandbox instance with Google Pay set up under **Connections > Catalog > Google Pay**, and a card connection for your currency.
- A Gr4vy API key. Create it in the dashboard under **Integrations > API Keys**, and keep its private key.
- A public HTTPS domain for the page. Google Pay doesn't run on `localhost`. To test on your computer, use a tool such as [ngrok](https://ngrok.com).
- A Google account with a card from [Google's test card suite](https://developers.google.com/pay/api/web/guides/resources/test-card-suite).

## Configure

1. Get the code. This sample is one folder of the [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs) repository, and it runs on its own:

   ```bash
   git clone https://github.com/gr4vy/samples-docs.git
   cd samples-docs/apps/google-pay
   npm install
   ```

2. Save your private key as `private_key.pem` in this folder.
3. Copy `config.json.example` to `config.json`, and set:

| Field | Value |
| --- | --- |
| `id` | Your Gr4vy instance ID. |
| `server` | `sandbox` or `production`. Google Pay runs in its `TEST` environment for `sandbox`. |
| `merchantAccountId` | Your merchant account ID, `default` if you have one. |
| `domain` | The domain the page runs on, with any subdomain, such as `www.example.com` or your ngrok host. No scheme. |
| `appUrl` | The page's full URL, such as `https://www.example.com`. Gr4vy sends the buyer back here after 3-D Secure. |
| `amount` | The amount in the smallest currency unit: `1299` is 12.99. |
| `currency` | ISO 4217 currency code. |
| `country` | ISO 3166 country code. |

Both files are gitignored.

## Run

```bash
npm run build
npm start
```

The app runs on `http://localhost:3000`. To test it through ngrok, run `ngrok http 3000`, and set `domain` and `appUrl` to the ngrok host before you start the app.

If you use `npm run dev` through ngrok instead, add the ngrok host to `allowedDevOrigins` in `next.config.js`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the sample in development mode on `http://localhost:3000`. |
| `npm run build` | Builds the sample. |
| `npm start` | Serves the build on `http://localhost:3000`. |
| `npm run check` | Installs from the lockfile, audits the dependencies, builds and runs the smoke test, as CI does. |

## Questions

For questions about Gr4vy, contact your Gr4vy account team or see the [Gr4vy docs](https://docs.gr4vy.com/guides/features/google-pay/overview). To report a problem with this sample, open an issue in [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs/issues).

## License

[MIT](LICENSE)
