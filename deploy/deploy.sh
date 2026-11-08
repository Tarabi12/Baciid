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

  # GitHub Actions connects with "deploy github": print collapsible log sections
  # and the time each stage took. Run by hand, the output stays plain.
  local gh=0 t0="" started
  [[ "${SSH_ORIGINAL_COMMAND:-}" == *github* ]] && gh=1
  started=$(date +%s)
  end_stage() {
    [ -n "$t0" ] || return 0
    echo "    ($(( $(date +%s) - t0 ))s)"
    if [ "$gh" = 1 ]; then echo "::endgroup::"; fi
    t0=""
  }
  stage() {
    end_stage
    t0=$(date +%s)
    if [ "$gh" = 1 ]; then echo "::group::$1"; else echo "==> $1"; fi
  }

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

  stage "Update code from GitHub"
  local before after
  before=$(git rev-parse HEAD)
  git fetch --quiet origin main
  git reset --hard --quiet origin/main
  after=$(git rev-parse HEAD)
  echo "    ${before:0:7} -> ${after:0:7}"
  git log --oneline -1

  stage "Install dependencies"
  npm ci --no-audit --no-fund

  stage "Database migrations"
  npx prisma migrate deploy

  stage "Build"
  npm run build

  stage "Restart app"
  # While the new build ran, the old app may have regenerated pages with the
  # old code into the new build's page cache; drop them so the new code renders.
  rm -rf .next/server/route-cache
  pm2 restart baciid --update-env

  stage "Health check"
  local code=000
  for _ in $(seq 1 20); do
    code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/ || true)
    [ "$code" = "200" ] && break
    sleep 2
  done
  end_stage
  if [ "$code" != "200" ]; then
    if [ "$gh" = 1 ]; then echo "::error::App did not respond with 200 (got $code)"; fi
    echo "!! App did not respond with 200 (got $code). Recent logs:"
    pm2 logs baciid --lines 40 --nostream || true
    exit 1
  fi

  # Let Bing & co. know the pages changed (best effort, never fails the deploy).
  node scripts/indexnow.mjs 2>&1 | tail -1 || true

  echo "Done in $(( $(date +%s) - started ))s. https://baciid.com is running ${after:0:7} (was ${before:0:7})"
}

main "$@"
