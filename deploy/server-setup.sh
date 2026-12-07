#!/usr/bin/env bash
# Secure one-time setup of a FRESH Ubuntu 24.04 VPS for baciid.com
# (any provider: Hostinger KVM, Namecheap, Contabo...).
#
#   scp deploy/server-setup.sh root@NEW_SERVER_IP:/root/
#   ssh root@NEW_SERVER_IP
#   bash /root/server-setup.sh
#
# Safe to re-run: finished steps are skipped. It stops twice and asks you to act:
#   1) add the server's read-only key to GitHub (so it can pull the private repo)
#   2) fill in /var/www/baciid/.env, then run the script again
#
# Before the HTTPS step, point the Cloudflare DNS records (baciid.com, www,
# account, manage) at this server's IP, set to "DNS only" (grey cloud).
#
# Security model (after the October 2026 compromise):
#   - The app runs as the unprivileged user "baciid", never as root.
#   - SSH: keys only, no passwords. Root may log in with a key only.
#   - GitHub Actions logs in as "baciid" with a key that can only run deploy.sh.
#   - Firewall allows only SSH, HTTP and HTTPS; fail2ban bans SSH brute force.
#   - Security updates install automatically.
set -euo pipefail

APP_USER=baciid
APP_DIR=/var/www/baciid
REPO=git@github.com:Tarabi12/Baciid.git
DOMAINS=(baciid.com www.baciid.com account.baciid.com manage.baciid.com)
# GitHub's published SSH host key (docs.github.com, "GitHub's SSH key fingerprints").
GITHUB_HOST_KEY="github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl"

say() { printf '\n\033[1;35m==> %s\033[0m\n' "$*"; }
as_app() { sudo -u "$APP_USER" -H bash -lc "$*"; }

[ "$(id -u)" = 0 ] || { echo "Run as root."; exit 1; }

say "System updates"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl gnupg git nginx ufw fail2ban unattended-upgrades \
  certbot python3-certbot-nginx
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF

say "Swap (next build needs it on 2 GB RAM)"
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

say "Node.js 22 and PM2"
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
command -v pm2 >/dev/null 2>&1 || npm install -g pm2
node -v

say "Firewall"
ufw allow OpenSSH >/dev/null
ufw allow 'Nginx Full' >/dev/null
ufw --force enable

say "fail2ban (bans IPs that guess SSH passwords)"
cat > /etc/fail2ban/jail.d/baciid.local <<'EOF'
[sshd]
enabled = true
maxretry = 5
findtime = 10m
bantime = 1h
EOF
systemctl enable --now fail2ban
systemctl restart fail2ban

say "App user '$APP_USER' (no password, no sudo)"
id "$APP_USER" >/dev/null 2>&1 || adduser --disabled-password --gecos "" "$APP_USER"
install -d -m 700 -o "$APP_USER" -g "$APP_USER" "/home/$APP_USER/.ssh"
install -d -o "$APP_USER" -g "$APP_USER" "$APP_DIR"

say "Your own SSH key for root (so passwords can be switched off)"
install -d -m 700 /root/.ssh
touch /root/.ssh/authorized_keys && chmod 600 /root/.ssh/authorized_keys
if ! grep -qE '^(ssh-ed25519|ssh-rsa|ecdsa-)' /root/.ssh/authorized_keys; then
  echo "On your Windows PC run:  type \$env:USERPROFILE\\.ssh\\id_ed25519.pub"
  echo "(if it doesn't exist, first run:  ssh-keygen -t ed25519  and press Enter at each question)"
  read -r -p "Paste that one line here and press Enter: " ADMIN_KEY
  case "$ADMIN_KEY" in
    ssh-ed25519\ *|ssh-rsa\ *|ecdsa-*) echo "$ADMIN_KEY" >> /root/.ssh/authorized_keys ;;
    *) echo "That isn't a public key line. Re-run the script."; exit 1 ;;
  esac
fi

say "Read-only GitHub key for the server"
KEY="/home/$APP_USER/.ssh/id_ed25519"
if [ ! -f "$KEY" ]; then
  as_app "ssh-keygen -t ed25519 -N '' -C 'baciid-server' -f $KEY -q"
fi
echo "$GITHUB_HOST_KEY" > "/home/$APP_USER/.ssh/known_hosts"
chown "$APP_USER:$APP_USER" "/home/$APP_USER/.ssh/known_hosts"
if [ ! -d "$APP_DIR/.git" ]; then
  # "ssh -T git@github.com" exits 1 even when the key works, so check its message instead.
  gh_check=$(as_app "ssh -o BatchMode=yes -T git@github.com" 2>&1 || true)
  if ! grep -q "successfully authenticated" <<<"$gh_check"; then
    echo
    echo "Add this key on GitHub: repo Tarabi12/Baciid > Settings > Deploy keys > Add deploy key"
    echo "(title: baciid-server, leave 'Allow write access' UNticked):"
    echo
    cat "$KEY.pub"
    echo
    read -r -p "Press Enter after adding it... "
  fi
  as_app "git clone $REPO $APP_DIR"
fi

say "Environment file"
ENV="$APP_DIR/.env"
if [ ! -f "$ENV" ]; then
  cat > "$ENV" <<EOF
NEXT_PUBLIC_SITE_URL="https://baciid.com"
NEXT_PUBLIC_PORTAL_URL="https://account.baciid.com"
NEXT_PUBLIC_ADMIN_URL="https://manage.baciid.com"
NEXTAUTH_URL="https://baciid.com"
NEXT_PUBLIC_CURRENCY="USD"
NEXT_PUBLIC_TIMESHEET_APP_URL="https://app.timesheetaccountant.com"

# Supabase: Project Settings > Database > Connection string (with the database password)
#   DATABASE_URL = pooled, port 6543, ending in ?pgbouncer=true
#   DIRECT_URL   = direct, port 5432
DATABASE_URL=""
DIRECT_URL=""

# Generated fresh on this server (signs everyone out once; that's intended)
AUTH_SECRET="$(openssl rand -base64 32)"

# Domains/hosting reseller: "mock" until the 20i API key works, then "20i"
RESELLER_PROVIDER="mock"
TWENTYI_API_KEY=""

# Email: a Resend API key (resend.com > API Keys)
EMAIL_PROVIDER="resend"
RESEND_API_KEY=""
CONTACT_NOTIFY_EMAIL="info@baciid.com"

# Blog images on Cloudflare R2 (R2 > Manage API tokens > Object Read & Write, bucket baciid-media)
R2_ACCOUNT_ID=""
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_BUCKET="baciid-media"
R2_PUBLIC_URL="https://media.baciid.com"

# Payment numbers shown at checkout
PAYMENT_EVC_NUMBER=""
PAYMENT_ZAAD_NUMBER=""
PAYMENT_EDAHAB_NUMBER=""
PAYMENT_PREMIER_NUMBER=""
EOF
  chown "$APP_USER:$APP_USER" "$ENV"
  chmod 600 "$ENV"
  echo
  echo "Created $ENV. Fill in the empty values (new passwords and keys):"
  echo "    nano $ENV"
  echo "Then run this script again:  bash /root/server-setup.sh"
  exit 0
fi
if grep -qE '^(DATABASE_URL|DIRECT_URL|RESEND_API_KEY)=""' "$ENV"; then
  echo "Some required values in $ENV are still empty. Fill them in (nano $ENV) and re-run."
  exit 1
fi
chown "$APP_USER:$APP_USER" "$ENV" && chmod 600 "$ENV"

say "Build the app (as $APP_USER)"
as_app "cd $APP_DIR && npm ci --no-audit --no-fund && npx prisma migrate deploy && npm run build"

say "Start the app with PM2 (as $APP_USER, starts on boot)"
if as_app "pm2 describe baciid" >/dev/null 2>&1; then
  as_app "cd $APP_DIR && pm2 restart baciid --update-env"
else
  as_app "cd $APP_DIR && pm2 start ecosystem.config.js"
fi
as_app "pm2 save"
env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$APP_USER" --hp "/home/$APP_USER" >/dev/null

say "Nginx"
echo "server_names_hash_bucket_size 64;" > /etc/nginx/conf.d/baciid-hash.conf
# If a (re)start ever fails, retry every 10 s instead of leaving the site down.
mkdir -p /etc/systemd/system/nginx.service.d
printf '[Service]
Restart=on-failure
RestartSec=10s
' > /etc/systemd/system/nginx.service.d/restart.conf
systemctl daemon-reload
# Copy only once: certbot adds the HTTPS lines to this file, and overwriting it drops them.
[ -f /etc/nginx/sites-available/baciid ] || cp "$APP_DIR/deploy/nginx-baciid.conf" /etc/nginx/sites-available/baciid
ln -sf /etc/nginx/sites-available/baciid /etc/nginx/sites-enabled/baciid
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

say "Real visitor IPs behind Cloudflare"
bash "$APP_DIR/deploy/cloudflare-realip.sh" || echo "    (skipped: Cloudflare IP list not reachable; re-run deploy/cloudflare-realip.sh later)"

say "HTTPS certificates"
SERVER_IP=$(curl -4 -s --max-time 10 https://api.ipify.org || true)
if [ ! -d /etc/letsencrypt/live/baciid.com ]; then
  args=(); for d in "${DOMAINS[@]}"; do args+=(-d "$d"); done
  if ! certbot --nginx "${args[@]}" --non-interactive --agree-tos -m info@baciid.com --redirect; then
    echo
    echo "Certificates could not be issued yet. In Cloudflare > DNS, make these A records"
    echo "point to ${SERVER_IP:-the IP of this server} with the cloud GREY (DNS only):"
    printf '    %s\n' "${DOMAINS[@]}"
    echo "Wait a minute, then run this script again."
    exit 1
  fi
fi

say "GitHub Actions deploy key (can only run deploy.sh, as $APP_USER)"
DK=/root/gh-actions-deploy
AUTH="/home/$APP_USER/.ssh/authorized_keys"
if ! grep -q "github-actions" "$AUTH" 2>/dev/null; then
  ssh-keygen -t ed25519 -N '' -C github-actions -f "$DK" -q
  echo "command=\"bash $APP_DIR/deploy/deploy.sh\",no-port-forwarding,no-agent-forwarding,no-X11-forwarding,no-pty $(cat "$DK.pub")" >> "$AUTH"
  chown "$APP_USER:$APP_USER" "$AUTH" && chmod 600 "$AUTH"
  echo
  echo "On GitHub: repo > Settings > Secrets and variables > Actions. Update these two secrets."
  echo
  echo "----- VPS_SSH_KEY (copy everything between the lines, including BEGIN/END) -----"
  cat "$DK"
  echo "----- end VPS_SSH_KEY -----"
  echo
  echo "----- VPS_HOST_KEY (one line) -----"
  cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub
  echo "----- end VPS_HOST_KEY -----"
  echo
  read -r -p "Press Enter after saving both secrets (the private key is then deleted from this server)... "
  shred -u "$DK" && rm -f "$DK.pub"
fi

say "SSH: keys only"
cat > /etc/ssh/sshd_config.d/00-baciid-hardening.conf <<'EOF'
PermitRootLogin prohibit-password
PasswordAuthentication no
KbdInteractiveAuthentication no
EOF
sshd -t && systemctl restart ssh

say "Health check"
for _ in $(seq 1 20); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/ || true)
  [ "$code" = "200" ] && break
  sleep 2
done
echo "App on :3000 answered $code"
echo
echo "Done. Before closing this window, open a NEW PowerShell and check you can still log in:"
echo "    ssh root@${SERVER_IP:-NEW_SERVER_IP}"
echo "(it should not ask for a password). If it fails, use VNC with the root password to fix it."
