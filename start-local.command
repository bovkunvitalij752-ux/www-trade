#!/bin/zsh
set -e
trade_dir="${0:A:h}"
cd "$trade_dir"
if curl -fsS --max-time 2 http://127.0.0.1:3100/en | grep -q 'WWW TRADE'; then
  open http://localhost:3100/en
  exit 0
fi
if [[ -x ../work/tools/bun ]]; then
  trade_bun="${trade_dir:h}/work/tools/bun"
elif command -v bun >/dev/null 2>&1; then
  trade_bun="$(command -v bun)"
else
  print 'Install Bun or use npm install && npm run build && npm run start.'
  exit 1
fi
if [[ ! -d node_modules ]]; then "$trade_bun" install --frozen-lockfile; fi
if [[ ! -f .next/BUILD_ID ]]; then "$trade_bun" --bun run build; fi
(for trade_attempt in {1..40}; do
  if curl -fsS --max-time 1 http://127.0.0.1:3100/en >/dev/null 2>&1; then open http://localhost:3100/en; break; fi
  sleep 0.5
done) &
exec "$trade_bun" --bun run start
