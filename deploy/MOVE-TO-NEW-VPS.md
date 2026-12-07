# Moving baciid.com to a new VPS (Hostinger)

What lives where, so nothing is lost when a server goes away:

| Data | Where | On the VPS? |
|---|---|---|
| Code | GitHub `Tarabi12/Baciid` | copy only |
| Database (customers, orders, blog, inquiries, subscribers) | Supabase | no |
| Blog images | Cloudflare R2 `baciid-media` | no |
| Analytics key, site content | Supabase (CmsContent) | no |
| Secrets (`.env`) | **only the VPS** | yes, recreate them |
| HTTPS certificates | Let's Encrypt | re-issued by the script |

## 1. Buy and open the server (Hostinger hPanel)

- VPS → **KVM 2** (2 vCPU, 8 GB RAM) or KVM 1 (4 GB; the script adds swap).
- Operating system: **Ubuntu 24.04** (plain, no control panel).
- Add your SSH key: the contents of `C:\Users\raash\.ssh\id_ed25519.pub`.
- Note the server's **IPv4 address**.

## 2. Make new secrets (the old `.env` is gone with the old VPS)

| Value | Where to get it |
|---|---|
| `DATABASE_URL`, `DIRECT_URL` | Supabase → Project Settings → Database. Reset the database password, then copy both connection strings. |
| `RESEND_API_KEY` | resend.com → API Keys → Create (delete the old one). |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Cloudflare → R2 → Manage API tokens → Create Account API token, Object Read & Write, bucket `baciid-media` (delete the old token). |
| `AUTH_SECRET` | Made by the script. |

## 3. Point the DNS at the new server (Cloudflare → baciid.com → DNS)

Edit these A records to the new IP, with the cloud **grey (DNS only)** until HTTPS is set up:
`baciid.com`, `www` (or its CNAME to baciid.com), `account`, `manage`.
Leave MX/TXT (Zoho email, Resend) and the Timesheet records (`*`, `console`) unchanged.

## 4. Run the setup script (PowerShell on your PC)

```
scp deploy/server-setup.sh root@NEW_IP:/root/
ssh root@NEW_IP
bash /root/server-setup.sh
```

It stops to ask for: your SSH key (already added in step 1), adding the server's read-only key on GitHub (Deploy keys), and filling in `/var/www/baciid/.env` with the values from step 2. Run it again after each stop. At the end it prints two GitHub secrets.

## 5. GitHub auto-deploy

- Repo → Settings → Secrets and variables → Actions: update `VPS_SSH_KEY` and `VPS_HOST_KEY` with what the script printed.
- Change `VPS_HOST` in `.github/workflows/deploy.yml` to the new IP.

## 6. After it works

- Cloudflare: you may turn the cloud orange (proxied) again; SSL/TLS mode **Full (strict)**.
- Webmail (optional): see `deploy/nginx-webmail.conf`.
