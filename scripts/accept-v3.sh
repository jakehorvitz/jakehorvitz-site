#!/usr/bin/env bash
# Proposed acceptance for the round-3 rooms (3D worlds v3). Copied from accept-v2.sh; only the names changed.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${SITE_PORT:-4332}"
python3 -m http.server "$PORT" --bind 127.0.0.1 >/tmp/site3d-v3-server.log 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
for _ in $(seq 1 50); do curl -sf "http://127.0.0.1:$PORT/" >/dev/null && break; sleep 0.2; done
# playwright-core is resolved from PLAYWRIGHT_CORE_DIR (a node_modules dir) or a local node_modules.
SITE_URL="http://127.0.0.1:$PORT/" NODE_PATH="${PLAYWRIGHT_CORE_DIR:-$PWD/node_modules}" node scripts/accept-v3.mjs
