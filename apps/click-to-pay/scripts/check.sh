#!/usr/bin/env bash
# What CI runs for this sample: a clean install from the lockfile, no high or
# critical advisories, lint, formatting, a production build, and the smoke test.
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci --no-audit --no-fund
npm audit --omit=dev --audit-level=high
npm run lint
npm run format:check
npm run build
bash scripts/smoke.sh
