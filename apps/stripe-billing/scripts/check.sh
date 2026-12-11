#!/bin/sh
# What CI runs for this sample: a clean install from the lockfile, the type
# check, and no high or critical advisories in the runtime dependencies.
set -eu
cd "$(dirname "$0")/.."
npm ci --no-audit --no-fund
npm run typecheck
npm audit --omit=dev --audit-level=high
