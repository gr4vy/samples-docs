#!/usr/bin/env bash
# What CI runs for this sample: a clean install from the lockfile, a syntax
# check, no high or critical advisories, and the smoke test.
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci --no-audit --no-fund
node --check server.js && node --check public/onelink.js
npm audit --omit=dev --audit-level=high
bash scripts/smoke.sh
