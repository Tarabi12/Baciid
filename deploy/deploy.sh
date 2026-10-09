#!/usr/bin/env bash
# Pull latest code and redeploy. Run on the VPS as the app user:
#   sudo -u baciid -H bash /var/www/baciid/deploy/deploy.sh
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

  # Keep nginx healthy first: a broken site config stops nginx from starting
  # after a reboot, which takes the whole site offline.
  if [ "$(id -u)" = 0 ]; then
    echo "==> Checking the web server"
    if ! nginx -t >/dev/null 2>&1; then
      # Long names such as webmail.baciid.com need a bigger server-names hash bucket.
      sed -i 's/#\s*server_names_hash_bucket_size 64;/server_names_hash_bucket_size 64;/' /etc/nginx/nginx.conf
    fi
    if ! nginx -t >/dev/null 2>&1 && [ -L /etc/nginx/sites-enabled/webmail ]; then
      echo "    webmail config still breaks nginx; disabling it"
      rm /etc/nginx/sites-enabled/webmail
    fi
    if nginx -t >/dev/null 2>&1; then
      if systemctl is-active --quiet nginx; then systemctl reload nginx; else systemctl restart nginx; fi
      echo "    nginx OK"
    else
      nginx -t || true
    fi
  fi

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
