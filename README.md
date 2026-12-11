# Gr4vy docs samples (samples-docs)

The server code samples of the [Gr4vy docs](https://docs.gr4vy.com), in all six server SDKs: C#, Go, Java, PHP, Python and TypeScript. CI runs every sample against a sandbox instance each day, on each pull request and on each new SDK release, so the code on the docs pages runs.

## Layout

```text
embed/                       one folder for each guide
  scenario.json              the steps that CI runs, in order, and what each must print
  create-token/              one folder for each step of the guide
    sample.cs  sample.go  sample.java  sample.php  sample.py  sample.ts
  get-transaction/
    ...
runners/<sdk>/               the SDK version and project files that each sample runs with
scripts/run.mjs              runs the scenarios
scripts/pay-with-embed.mjs   pays with a test card, as Embed does in the browser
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

The samples use `example` as the instance ID, as the docs do. The runner replaces it with `GR4VY_ID`, and writes the key to `private_key.pem` in the runner folder for the length of the run. The samples use the `default` merchant account.

## Add a sample

1. Add a folder for the step, with one file for each SDK.
2. Add the step to the guide's `scenario.json`, with a `match` pattern that proves it worked. `capture` keeps the match for a later step's `args`.
3. Run it in every SDK.
4. In the docs repository, add a `samples:start <guide>/<step>` marker to the page and run `node .github/sync-samples.mjs --from ../samples-docs`.

## How the docs use this repository

`gr4vy-docs-mintlify` pins a commit of this repository in `.github/samples-docs.json`. Its `.github/sync-samples.mjs` script copies each sample into its page, and its CI checks that the pages match the pinned commit. Change a sample here first, then update the pin and the pages there.

## CI configuration

- Variable `GR4VY_ID`: the sandbox instance.
- Secret `GR4VY_PRIVATE_KEY`: the private key of an API key pair on that instance, used only by this CI. Add it to the Dependabot secrets too, so that SDK update pull requests can run.
