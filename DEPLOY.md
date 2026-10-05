# Deploying Baciid Enterprise to the VPS

Target server: **server1.baciid.com — 66.29.134.130** (Ubuntu 24.04, 2 GB RAM).
Stack: Node 22 + PM2 + Nginx + Let's Encrypt. Database stays on **Supabase**.

Replace `GITHUB_REPO_URL` below with your repo (e.g. `https://github.com/<you>/baciid.git`).

---

## 1. Push the code to GitHub (on your Windows machine)

The project is ready. From the project folder:

```bash
git init
git add .
git commit -m "Baciid Enterprise website"
git branch -M main
git remote add origin GITHUB_REPO_URL
git push -u origin main
```

> `.env` is gitignored, so your secrets are **not** pushed. You will create `.env` directly on the server in step 4.

---

## 2. Connect to the VPS and provision it

SSH in as root (password from Namecheap, or use the VNC console):

```bash
ssh root@66.29.134.130
```

Upload or paste the setup script, then run it (installs Node 22, PM2, Nginx, certbot, swap, firewall):

```bash
curl -fsSL https://raw.githubusercontent.com/<you>/baciid/main/deploy/vps-setup.sh -o vps-setup.sh
bash vps-setup.sh
```

(If the repo is private, clone first in step 3 and run `bash /var/www/baciid/deploy/vps-setup.sh`.)

---

## 3. Get the code onto the server

```bash
git clone GITHUB_REPO_URL /var/www/baciid
cd /var/www/baciid
```

For a **private** repo, use a GitHub Personal Access Token (or deploy key) when prompted for the password.

---

## 4. Create the production `.env` on the server

```bash
nano /var/www/baciid/.env
```

Paste this, filling the Supabase + secret values (reuse the ones from your local `.env`):

```env
NEXT_PUBLIC_SITE_URL="https://baciid.com"
NEXTAUTH_URL="https://baciid.com"

# Supabase (same as local)
DATABASE_URL="postgresql://postgres.PROJECT:PASSWORD@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.PROJECT:PASSWORD@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"

# Auth (reuse your local AUTH_SECRET, or generate: openssl rand -base64 32)
AUTH_SECRET="..."

# Reseller: keep mock until the 20i API key authenticates
RESELLER_PROVIDER="mock"

# Email: log until you add Resend
EMAIL_PROVIDER="log"
EMAIL_FROM="Baciid Enterprise <info@baciid.com>"

NEXT_PUBLIC_CURRENCY="USD"
NEXT_PUBLIC_TIMESHEET_APP_URL="https://app.timesheetaccountant.com"
CONTACT_NOTIFY_EMAIL="info@baciid.com"
```

Save: `Ctrl+O`, `Enter`, `Ctrl+X`.

---

## 5. Build and start the app

```bash
cd /var/www/baciid
npm ci
npm run build
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u root --hp /root   # run the command it prints
```

Check it's up locally: `curl -I http://127.0.0.1:3000` (expect `200`).

---

## 6. Nginx reverse proxy

```bash
cp /var/www/baciid/deploy/nginx-baciid.conf /etc/nginx/sites-available/baciid
ln -s /etc/nginx/sites-available/baciid /etc/nginx/sites-enabled/baciid
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
```

---

## 7. Point the domain (DNS)

In your **baciid.com** DNS (registrar / Cloudflare), add:

| Type | Host | Value          |
|------|------|----------------|
| A    | @    | 66.29.134.130  |
| A    | www  | 66.29.134.130  |

Wait for DNS to propagate (check: `dig +short baciid.com` returns the IP).

---

## 8. HTTPS (Let's Encrypt)

Once DNS points to the server:

```bash
certbot --nginx -d baciid.com -d www.baciid.com
```

Follow the prompts (email, agree, redirect HTTP→HTTPS). Auto-renewal is installed.

Done: **https://baciid.com** is live. 🎉

---

## Updating later

Push changes to GitHub, then on the server:

```bash
bash /var/www/baciid/deploy/deploy.sh
```

(pulls, installs, runs migrations, rebuilds, restarts PM2)

---

## Notes

- **Memory:** `next build` on 2 GB RAM is tight; the setup script adds 2 GB swap to avoid out-of-memory during build.
- **Database:** stays on Supabase — nothing to install on the VPS. Migrations run with `npx prisma migrate deploy`.
- **20i / email:** flip `RESELLER_PROVIDER="20i"` and `EMAIL_PROVIDER="resend"` in `.env` (then `pm2 restart baciid`) once those are ready.
- **Logs:** `pm2 logs baciid` ; **status:** `pm2 status` ; **restart:** `pm2 restart baciid`.

## Automatic deploys (GitHub Actions)

Every push to `main` runs `.github/workflows/deploy.yml`, which SSHes into the VPS and runs
`deploy/deploy.sh` (update code, `npm ci`, migrations, build, `pm2 restart`, health check).
Watch runs under the repo's **Actions** tab; a run can also be started by hand there (**Run workflow**).

One-time setup on the VPS (as root):

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_actions -N "" -C github-actions
echo "command=\"bash /var/www/baciid/deploy/deploy.sh\",no-port-forwarding,no-agent-forwarding,no-X11-forwarding,no-pty $(cat ~/.ssh/github_actions.pub)" >> ~/.ssh/authorized_keys
cat ~/.ssh/github_actions                      # -> secret VPS_SSH_KEY
cat /etc/ssh/ssh_host_ed25519_key.pub | cut -d' ' -f1,2   # -> secret VPS_HOST_KEY
```

Add both values in GitHub: **Settings → Secrets and variables → Actions → New repository secret**.
The key in `authorized_keys` is restricted to running the deploy script — it cannot open a shell.
