#!/usr/bin/env bash
# Runs the graded commands against your running app and saves each command
# with its output in evidence/. Usage: bash scripts/collect-evidence.sh [url]
set -euo pipefail
cd "$(dirname "$0")/.."
base="${1:-http://localhost:8080}"
mkdir -p evidence

run() { # run <file> <command>
  { printf '$ %s\n' "$2"; eval "$2"; echo; } 2>&1 | tee "evidence/$1"
  echo
}

import='node util/import-mongo/index.js --reset'
if kubectl get deployment giftlink-backend >/dev/null 2>&1; then
  run inserted_items "kubectl exec deployment/giftlink-backend -- $import"
elif docker compose ps --status running --services 2>/dev/null | grep -qx backend; then
  run inserted_items "docker compose exec -T backend $import"
else
  run inserted_items "(cd giftlink-backend && $import)"
fi

email="demo$(date +%s)@example.com"
json="-H 'Content-Type: application/json'"
run mainpage "curl -fsS $base/api/gifts"
run register "curl -fsS -X POST $base/api/auth/register $json -d '{\"firstName\":\"Demo\",\"lastName\":\"User\",\"email\":\"$email\",\"password\":\"demo-pass-123\"}'"
run login "curl -fsS -X POST $base/api/auth/login $json -d '{\"email\":\"$email\",\"password\":\"demo-pass-123\"}'"
run item_detail "curl -fsS $base/api/gifts/101"
run search_item "curl -fsS '$base/api/search?category=Kitchen'"

echo "Saved in evidence/:"
ls evidence
