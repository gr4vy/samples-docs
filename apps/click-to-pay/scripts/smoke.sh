#!/usr/bin/env bash
# Proves the built app is served, and that the API routes answer from the
# server. Without a private key, creating a checkout session must fail there,
# not in the browser.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d dist ] || npm run build
log=$(mktemp)
pid=
trap '[ -n "$pid" ] && kill "$pid" 2>/dev/null; rm -f "$log"' EXIT
port=$(node -e 'const s=require("net").createServer().listen(0,()=>{console.log(s.address().port);s.close()})')
node_modules/.bin/vite preview --host localhost --port "$port" --strictPort >"$log" 2>&1 &
pid=$!
for _ in $(seq 30); do
  curl -fs -o /dev/null "http://localhost:$port/" && break
  sleep 1
done
curl -fs -o /dev/null "http://localhost:$port/" || { cat "$log"; exit 1; }
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "http://localhost:$port/api/transactions" -H 'Content-Type: application/json' -d '{}')
[ "$code" = 400 ] || { echo "smoke: /api/transactions gave $code, want 400"; cat "$log"; exit 1; }
echo "smoke: page and API routes answer on port $port"
