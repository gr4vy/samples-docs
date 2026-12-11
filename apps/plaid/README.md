# Plaid with Gr4vy

A Next.js sample of a bank payment through Plaid Link and Gr4vy. It is the sample for the [Plaid bank integration docs](https://docs.gr4vy.com/connections/payments/plaid-bank-integration).

1. The server creates a Plaid Link token through Gr4vy (`pages/api/session.js`).
2. The page opens Plaid Link, and the buyer connects a bank account (`pages/index.js`).
3. The server creates a transaction with the public token and the account the buyer picked (`pages/api/transaction.js`), and the page shows its status.

If the Plaid identity product is off, the transaction also needs the buyer's name: set `buyer` in `pages/api/transaction.js`.

> [!IMPORTANT]
> This is sample code, not a production service: its routes check no caller. Use it to learn the flow and to test against a sandbox.

## Requirements

- Node.js 22 or later.
- A Gr4vy sandbox instance with a Plaid connection, and a bank processor connection that makes the payment, such as Plaid Transfer. See the [Plaid bank integration docs](https://docs.gr4vy.com/connections/payments/plaid-bank-integration).
- A Gr4vy API key. Create it in the dashboard under **Integrations > API Keys**, and keep its private key.

## Configure

1. Get the code. This sample is one folder of the [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs) repository, and it runs on its own:

   ```bash
   git clone https://github.com/gr4vy/samples-docs.git
   cd samples-docs/apps/plaid
   npm install
   ```

2. Save your private key as `private_key.pem` in this folder.
3. Copy `config.json.example` to `config.json`, and set:

| Field | Value |
| --- | --- |
| `id` | Your Gr4vy instance ID. |
| `server` | `sandbox` or `production`. |
| `merchantAccountId` | Your merchant account ID, `default` if you have one. |
| `paymentServiceId` | The ID of the bank processor connection that makes the payment, such as Plaid Transfer. Not the ID of the Plaid connection. |

Both files are gitignored.

## Run

```bash
npm run dev
```

Open <http://localhost:3000>, and select **Link your bank account**. In the Plaid sandbox, use the phone number and one-time code that Plaid Link shows at the bottom of the screen.

To test on HTTPS, expose the server with a tool such as [ngrok](https://ngrok.com): `ngrok http 3000`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the sample on `http://localhost:3000`. |
| `npm run build` | Builds the sample. |
| `npm run check` | Installs from the lockfile, audits the dependencies, builds and runs the smoke test, as CI does. |

## Questions

For questions about Gr4vy, contact your Gr4vy account team or see the [Gr4vy docs](https://docs.gr4vy.com). To report a problem with this sample, open an issue in [gr4vy/samples-docs](https://github.com/gr4vy/samples-docs/issues).

## License

[MIT](LICENSE)
