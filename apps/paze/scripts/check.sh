#!/usr/bin/env bash
# What CI runs for this sample: a clean install from the lockfile, no high or
# critical advisories, a production build, and the smoke test.
set -euo pipefail
cd "$(dirname "$0")/.."
export NEXT_TELEMETRY_DISABLED=1
[ -f config.js ] || cp config.js.example config.js
npm ci --no-audit --no-fund
npm audit --omit=dev --audit-level=high
npx next build
bash scripts/smoke.sh
