# Baciid Enterprise

The official corporate website, cloud commerce platform, and customer‑portal foundation for **Baciid Enterprise** — a Somalia‑based business technology and professional services company.

> One partner. Multiple business needs. Practical solutions.

Built with **Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · PostgreSQL (Prisma)**.

---

## What this is (and isn't)

This repository is the **Baciid Enterprise corporate website + cloud commerce frontend**. Three concerns are kept **logically separate** so the app never becomes one cluttered dashboard:

| # | System | Lives here? | Notes |
|---|--------|-------------|-------|
| 1 | Corporate website | ✅ Yes | Home, About, Solutions, Services, Resources, Contact |
| 2 | Cloud hosting & domain commerce | ✅ Yes | Domain search, hosting packages, checkout flow, portal |
| 3 | **TimeSheet Accountant** application | ❌ No | A **separate** business app — the site only presents & links to it |

The site is intentionally **not** an ERP / admin / SaaS dashboard. TimeSheet Accountant appears as one of Baciid's products with its own presentation and an outbound CTA (`NEXT_PUBLIC_TIMESHEET_APP_URL`).

---

## Getting started

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env        # then edit values

# 3. Generate the Prisma client
npm run prisma:generate

# 4. (Optional) create the database schema — requires a running PostgreSQL
npm run prisma:migrate

# 5. Run
npm run dev                 # http://localhost:3000
```

The site runs **without a database** for local development and design work — all catalogue content is served from editable files in `src/lib/content/*`, and the domain/hosting APIs use the built‑in **mock reseller provider**.

### Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build & serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run prisma:generate` | Generate the Prisma client |
| `npm run prisma:migrate` | Create/apply migrations |
| `npm run prisma:studio` | Inspect the database |

---

## Project structure

```
src/
├─ app/                       # App Router
│  ├─ page.tsx                # Home
│  ├─ about/  solutions/  services/[slug]/
│  ├─ timesheet-accountant/   # Product page (links OUT to the app)
│  ├─ cloud/                  # Cloud commerce
│  │  ├─ domains/  hosting/
│  ├─ resources/[slug]/  contact/  legal/
│  ├─ api/                    # Route handlers (thin layer over services)
│  │  ├─ domains/search/  hosting/packages/  contact/
│  ├─ sitemap.ts  robots.ts  not-found.tsx
├─ components/
│  ├─ layout/                 # Header, Footer
│  ├─ ui/                     # Design system (Button, Section, Icon, …)
│  ├─ sections/               # Reusable page sections
│  ├─ home/  cloud/  contact/ # Feature components
├─ lib/
│  ├─ site.ts                 # Site config + navigation
│  ├─ content/                # EDITABLE content blocks (services, hosting, …)
│  ├─ services/               # Business/service layer
│  │  ├─ reseller/            # Reseller provider abstraction (see below)
│  │  ├─ domains.ts  hosting.ts
│  ├─ db.ts                   # Prisma singleton
prisma/
└─ schema.prisma             # PostgreSQL data model (all commerce/portal entities)
```

---

## Reseller integration architecture

Domain and hosting **infrastructure is supplied by third‑party reseller providers**. The frontend never talks to a vendor directly — it depends on a single interface so a provider can be **connected or replaced without rebuilding the site**.

```
UI / API route  →  lib/services/{domains,hosting}.ts  →  ResellerProvider (interface)
                                                          ├─ mock-provider   (default)
                                                          ├─ resellerclub    (add later)
                                                          ├─ enom            (add later)
                                                          └─ …
```

- Interface: `src/lib/services/reseller/types.ts`
- Registry / selection: `src/lib/services/reseller/index.ts` (`RESELLER_PROVIDER` env)
- Default stub: `src/lib/services/reseller/mock-provider.ts`

**To add a real provider:** implement `ResellerProvider`, register it in `index.ts`, and set `RESELLER_PROVIDER` + credentials in `.env`. No UI changes required. Hooks are ready for: availability checks, pricing, registration, renewal, hosting provisioning, and service status.

---

## Content & pricing

All illustrative pricing, storage, bandwidth, and specifications are **editable placeholders** (`src/lib/content/hosting.ts`) shown for layout only. No prices, statistics, testimonials, clients, or awards are fabricated. Replace placeholders with real reseller catalogue data (or move them to the `HostingPackage` table) before launch.

---

## Data model

`prisma/schema.prisma` models the commerce & portal domain: `User`, `CustomerAccount`, `Company`, `HostingPackage`, `HostingProduct`, `Domain`, `DomainRegistration`, `Order`, `OrderItem`, `Payment`, `Invoice`, `Subscription`, `Renewal`, `CustomerService`, `SupportTicket`, `Notification`, `ContactInquiry`, `BlogPost`, `CmsContent`. Money is stored in **minor units** (integers). The TimeSheet Accountant application is deliberately not modelled here.

---

## Quality & SEO

- Fully responsive (desktop / tablet / mobile) with an accessible mobile nav
- Semantic HTML, skip‑link, focus states, `prefers-reduced-motion` support
- Light **and** dark theme (`prefers-color-scheme`, override via `data-theme`)
- Metadata + Open Graph, JSON‑LD Organization, `sitemap.xml`, `robots.txt`, clean URLs
- Lightweight scroll‑reveal (IntersectionObserver, no animation library) with a no‑JS fallback

---

## Notes

- The **Contact** API validates and acknowledges submissions; wiring it to persist (`ContactInquiry`) and notify `CONTACT_NOTIFY_EMAIL` is marked with a `TODO`.
- The **Customer Portal** (My Services, Domains, Hosting, Invoices, Payments, Renewals, Support, Settings) is previewed on `/cloud` and modelled in the schema, ready to build as a separate authenticated area.
