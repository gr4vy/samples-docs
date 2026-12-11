# Trustly direct web integration with Gr4vy

A Next.js sample that opens Trustly's bank widget on your own page, through a Gr4vy Trustly (United States) connection. It is the sample for the [Trustly connector docs](https://docs.gr4vy.com/connections/payments/trustly-trustly).

1. The server creates a Gr4vy transaction with `method: "trustly"` and `integration_client: "web"` (`pages/api/transactions/index.js`).
2. The browser exchanges the transaction's session token for Trustly's establish data, directly with the Gr4vy API (`pages/index.js`).
3. The page loads Trustly's script and opens the bank widget.
4. After the buyer approves, Gr4vy sends them back to the page with `?transaction_id=...`, and the page shows the transaction status (`pages/api/transactions/[id].js`).

> [!IMPORTANT]
> This is sample code, not a production service. It has little error handling, and it relies on the redirect for the result: in production, use webhooks as the source of truth.

## Requirements

- Node.js 22 or later.
- A Gr4vy sandbox instance and an API key. Create the key in the dashboard under **Integrations > API Keys**, and keep its private key.
- A Trustly (United States) connection. Add it in the dashboard under **Connections > Catalog**, with the credentials in the [connector docs](https://docs.gr4vy.com/connections/payments/trustly-trustly#setup).

## Configure

1. Get the code. This sample is one folder of the [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs) repository, and it runs on its own:

   ```bash
   git clone https://github.com/gr4vy/samples-docs.git
   cd samples-docs/apps/trustly
   npm install
   ```

2. Save your private key as `private_key.pem` in this folder.
3. Copy `config.json.example` to `config.json`, and set:

| Field | Value |
| --- | --- |
| `id` | Your Gr4vy instance ID. |
| `server` | `sandbox` or `production`. |
| `merchantAccountId` | Your merchant account ID, `default` if you have one. |
| `amount`, `country`, `currency` | The transaction to create, in the smallest currency unit: `1299` is $12.99. |
| `redirectUrl` | Where Gr4vy sends the buyer after Trustly: this page, `http://localhost:3000/` by default. |

Both files are gitignored.

## Run

```bash
npm run dev
```

Open <http://localhost:3000>. The page creates a transaction and opens the Trustly widget. In the Trustly sandbox, choose the Demo Bank, sign in with any username and password, and select the first account.

To test on HTTPS, expose the server with a tool such as [ngrok](https://ngrok.com): `ngrok http 3000`, and set `redirectUrl` to the HTTPS address it gives you.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the sample on `http://localhost:3000`. |
| `npm run build` | Builds the sample. |
| `npm run check` | Installs from the lockfile, audits the dependencies, builds and runs the smoke test, as CI does. |

## Questions

For questions about Gr4vy, contact your Gr4vy account team or see the [Gr4vy docs](https://docs.gr4vy.com). To report a problem with this sample, open an issue in [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs/issues).

## License

[MIT](LICENSE)
