#!/usr/bin/env bash
# Pull latest code and redeploy. Run on the VPS:  bash /var/www/baciid/deploy/deploy.sh
# Also run automatically by GitHub Actions (.github/workflows/deploy.yml) on every push to main.
#
# Everything lives inside main() so bash parses the whole script before running it;
# the git update below replaces this very file, and that must not affect the run.
set -euo pipefail

main() {
  cd /var/www/baciid

  # One deploy at a time: a second push waits for the first to finish.
  exec 9>/tmp/baciid-deploy.lock
  flock 9

  echo "==> Updating code"
  local before after
  before=$(git rev-parse HEAD)
  git fetch --quiet origin main
  git reset --hard --quiet origin/main
  after=$(git rev-parse HEAD)
  echo "    ${before:0:7} -> ${after:0:7}"
  git log --oneline -1

  echo "==> Installing dependencies"
  npm ci --no-audit --no-fund

  echo "==> Applying any new database migrations"
  npx prisma migrate deploy

  echo "==> Building"
  npm run build

  echo "==> Restarting app"
  pm2 restart baciid --update-env

  echo "==> Health check"
  local code=000
  for _ in $(seq 1 20); do
    code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/ || true)
    [ "$code" = "200" ] && break
    sleep 2
  done
  if [ "$code" != "200" ]; then
    echo "!! App did not respond with 200 (got $code). Recent logs:"
    pm2 logs baciid --lines 40 --nostream || true
    exit 1
  fi

  echo "Done. https://baciid.com is running ${after:0:7}"
}

main "$@"
