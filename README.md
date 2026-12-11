# Gr4vy docs samples (samples-docs)

Code samples for the [Gr4vy docs](https://docs.gr4vy.com).

- `guides/` holds the server samples of the build guides, in all six server SDKs: C#, Go, Java, PHP, Python and TypeScript. CI runs every sample against a sandbox instance each night and on each pull request, with the latest release of each SDK, so the code on the docs pages runs.
- `apps/` holds standalone sample apps. Each folder has its own README and runs on its own.

## Apps

| Folder | What it shows | Docs |
| --- | --- | --- |
| [`apps/click-to-pay`](apps/click-to-pay) | Click to Pay with Secure Fields, in three layouts, with a small server | [Click to Pay](https://docs.gr4vy.com/guides/features/click-to-pay/overview) |
| [`apps/google-pay`](apps/google-pay) | Google Pay on the web without Embed, with 3-D Secure | [Google Pay](https://docs.gr4vy.com/guides/features/google-pay/web-without-sdk) |
| [`apps/paypal`](apps/paypal) | The PayPal button renders on page load, and the transaction is created only when the buyer clicks | [PayPal](https://docs.gr4vy.com/connections/payments/paypal-paypal) |
| [`apps/paze`](apps/paze) | Paze on the web and in a simulated mobile flow, through a Paze connection | [Paze](https://docs.gr4vy.com/guides/features/paze/overview) |
| [`apps/plaid`](apps/plaid) | A bank payment through Plaid Link, with a bank processor connection | [Plaid](https://docs.gr4vy.com/connections/payments/plaid-bank-integration) |
| [`apps/stripe-billing`](apps/stripe-billing) | Stripe Billing runs subscriptions while Gr4vy stores the cards and makes every charge and refund | [Connect Stripe Billing](https://docs.gr4vy.com/guides/features/recurring-payments/stripe-billing) |
| [`apps/stripe-onelink`](apps/stripe-onelink) | Stripe's Payment Element or the Link button on your own page, through a Stripe Onelink connection | [Stripe Onelink](https://docs.gr4vy.com/connections/payments/stripe-onelink) |
| [`apps/trustly`](apps/trustly) | Trustly's bank widget on your own page, through a Trustly (United States) connection | [Trustly (United States)](https://docs.gr4vy.com/connections/payments/trustly-trustly) |

Each app has a `scripts/check.sh` that CI runs on every pull request and each night.

## Layout

```text
guides/
  embed/                     one folder for each guide
    scenario.json            the steps that CI runs, in order, and what each must print
    create-token/            one folder for each step of the guide
      sample.cs  sample.go  sample.java  sample.php  sample.py  sample.ts
    get-transaction/
runners/<sdk>/               the project files that each guide sample runs with
apps/<name>/                 a standalone sample app
scripts/run.mjs              runs the guide scenarios
scripts/pay-with-embed.mjs   pays with a test card, as Embed does in the browser
scripts/merchant.mjs         creates and deletes the merchant account for a run
```

Each sample is a complete program. When a page shows only part of it, `docs:start` and `docs:end` comments mark the lines to show. A sample can have more than one such region; the page joins them with a blank line.

## Run the samples

You need Docker and Node 24. Each SDK runs in its official Docker image.

```sh
export GR4VY_ID=your-sandbox-instance-id
export GR4VY_PRIVATE_KEY_PATH=./private_key.pem
node scripts/run.mjs                          # every guide in every SDK
node scripts/run.mjs --lang go --guide embed  # one SDK and one guide
```

Each run installs the latest release of each SDK and prints its version. The samples use `example` as the instance ID and the `default` merchant account, as the docs do. The runner replaces the ID with `GR4VY_ID`, and writes the key to `private_key.pem` in the runner folder for the length of the run.

Each run also creates a merchant account named `samples-<random>` with a Card Simulator connection, uses it in place of `default`, and deletes it at the end. To use a merchant account of your own that has a card connection, set `GR4VY_MERCHANT_ACCOUNT_ID`.

## Add a sample

1. Add a folder for the step, with one file for each SDK.
2. Add the step to the guide's `scenario.json`, with a `match` pattern that proves it worked. `capture` keeps the match for a later step's `args`.
3. Run it in every SDK.
4. In the docs repository, add a `samples:start <guide>/<step>` marker to the page and run `node .github/sync-samples.mjs --from ../samples-docs`.

## How the docs use this repository

`gr4vy-docs-mintlify` pins a commit of this repository in `.github/samples-docs.json`. Its `.github/sync-samples.mjs` script copies each sample into its page, and its CI checks that the pages match the pinned commit. Change a sample here first, then update the pin and the pages there.

## Dependencies

Samples aren't kept evergreen, and no bot updates them. The guide runners always use the latest SDK release, because the docs tell readers to use it. Each app pins its versions in its own lockfile; update them by hand when you change the app.

## CI configuration

- Variable `GR4VY_ID`: the sandbox instance, `e2e`, which the SDK end-to-end tests also use.
- Secret `GR4VY_PRIVATE_KEY`: the private key of an API key pair on that instance that can create and delete merchant accounts.
