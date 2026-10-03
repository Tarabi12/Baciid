#!/usr/bin/env bash
# Pull latest code and redeploy. Run on the VPS:  bash deploy/deploy.sh
set -euo pipefail
cd /var/www/baciid

echo "==> Pulling latest"
git pull --ff-only

echo "==> Installing dependencies"
npm ci

echo "==> Applying any new database migrations"
npx prisma migrate deploy

echo "==> Building"
npm run build

echo "==> Restarting app"
pm2 restart baciid --update-env

echo "Done. https://baciid.com"
