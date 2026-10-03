#!/usr/bin/env bash
# One-time VPS provisioning for the Baciid Enterprise Next.js app.
# Target: Ubuntu 24.04 (blank), run as root:  bash vps-setup.sh
set -euo pipefail

echo "==> Updating system"
apt-get update -y && apt-get upgrade -y

echo "==> Creating 2G swap (helps 'next build' on 2GB RAM)"
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo "   swap created"
else
  echo "   swap already present"
fi

echo "==> Installing base packages (git, nginx, certbot, build tools)"
apt-get install -y ca-certificates curl gnupg git nginx ufw \
  certbot python3-certbot-nginx

echo "==> Installing Node.js 22 LTS"
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
node -v && npm -v

echo "==> Installing PM2"
npm install -g pm2

echo "==> Firewall (allow SSH + HTTP/HTTPS)"
ufw allow OpenSSH || true
ufw allow 'Nginx Full' || true
yes | ufw enable || true

echo "==> Preparing app directory /var/www/baciid"
mkdir -p /var/www/baciid
chown -R "$USER":"$USER" /var/www/baciid

echo ""
echo "============================================================"
echo " System ready. Next steps (see DEPLOY.md):"
echo "   1) git clone <your repo> /var/www/baciid"
echo "   2) create /var/www/baciid/.env (production values)"
echo "   3) cd /var/www/baciid && npm ci && npm run build"
echo "   4) pm2 start ecosystem.config.js && pm2 save && pm2 startup"
echo "   5) configure Nginx + certbot for baciid.com"
echo "============================================================"
