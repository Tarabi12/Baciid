-- Blog: post fields, reader comments and likes.

-- AlterTable
ALTER TABLE "BlogPost" ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "BlogPost" ADD COLUMN "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "BlogPost" ADD COLUMN "coverImage" TEXT;
ALTER TABLE "BlogPost" ADD COLUMN "authorName" TEXT;

-- CreateEnum
CREATE TYPE "CommentStatus" AS ENUM ('PENDING', 'APPROVED', 'SPAM');

-- CreateTable
CREATE TABLE "BlogComment" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" "CommentStatus" NOT NULL DEFAULT 'PENDING',
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlogComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogLike" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlogLike_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BlogComment_postId_status_createdAt_idx" ON "BlogComment"("postId", "status", "createdAt");
CREATE INDEX "BlogComment_status_createdAt_idx" ON "BlogComment"("status", "createdAt");
CREATE UNIQUE INDEX "BlogLike_postId_visitor_key" ON "BlogLike"("postId", "visitor");
CREATE INDEX "BlogLike_postId_idx" ON "BlogLike"("postId");

-- AddForeignKey
ALTER TABLE "BlogComment" ADD CONSTRAINT "BlogComment_postId_fkey" FOREIGN KEY ("postId") REFERENCES "BlogPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BlogLike" ADD CONSTRAINT "BlogLike_postId_fkey" FOREIGN KEY ("postId") REFERENCES "BlogPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Supabase: keep the tables private to the API (Prisma connects as owner).
ALTER TABLE "BlogComment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "BlogLike" ENABLE ROW LEVEL SECURITY;

-- Move the built-in articles into the database so they can be managed in
-- Admin > Blog. Existing posts with the same slug are left untouched.
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-ict-solutions-in-somalia-guide$article$, $article$ict-solutions-in-somalia-guide$article$, $article$ICT solutions in Somalia: a practical guide for businesses$article$, $article$What ICT solutions a business in Somalia needs, where to start, and how to choose the right ICT partner.$article$, $article$ICT solutions are the systems and online services a business uses to run day to day: accounting and ERP software, a website, a domain name, business email, web hosting, and the IT support that keeps it all working. For businesses in Somalia, the right ICT setup means fewer lost records, faster decisions, and customers who can find you online.

This guide explains what ICT solutions a typical business in Somalia needs, in what order to put them in place, and how to choose a partner to help.

## What counts as an ICT solution for a business?

Most businesses need the same building blocks, whatever their size:

- A business system to record sales, purchases, stock, expenses and payroll, ideally connected to the accounts.
- A domain name, such as yourbusiness.so or yourbusiness.com, so customers and partners can find you.
- Professional email on that domain, which looks far more credible than a free email address.
- A website that explains what you do and how to reach you.
- Reliable hosting that keeps the website and email online.
- Support from people who can set things up, fix problems and train your team.

## Where should a business in Somalia start?

Start with the problem that costs you most today.

1. If you lose track of stock, cash or debts, start with a business system. Connecting sales, purchasing and inventory to an accounting core gives you numbers you can trust.
2. If customers cannot find you, or you use a personal email address, start with a domain, business email and a simple website.
3. If you already have systems that don't talk to each other, start with a review of how your business actually works, then connect the pieces.

You do not need everything at once. A good ICT plan adds one layer at a time, so each step pays for itself before the next.

## Why local matters

Imported software and foreign providers often assume things that don't hold in Somalia: card payments, unfamiliar workflows, support in another time zone and another language. A local partner understands how businesses here buy, sell and get paid, can register a .so domain for you, accepts mobile money such as EVC Plus, ZAAD, eDahab and Premier Wallet, and can support your team in Somali.

## How to choose an ICT company in Somalia

Ask any provider these questions before you commit:

- Can you show me a working system, not just a presentation?
- What exactly is included in the price, and what will renewals cost?
- Who supports us after launch, and how do we reach them?
- Can we pay with local payment methods?
- Will my data and my domain be registered in my company's name?

## How Baciid helps

Baciid Enterprise is a Somali ICT and business technology company. We set up ERP and accounting systems, including our own TimeSheet Accountant software, build websites and apps, register .so and international domains, host websites and business email, and provide IT support, all from one team that works in Somali and English.

If you are not sure where to start, tell us about your business through the contact page or book a free demo, and we will recommend a practical first step.$article$, $article$Business Guides$article$, 'PUBLISHED', TIMESTAMP '2026-11-26 08:00:00', TIMESTAMP '2026-11-26 08:00:00', CURRENT_TIMESTAMP, true, ARRAY[$article$ICT$article$,$article$Somalia$article$,$article$Business technology$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-what-is-business-technology$article$, $article$what-is-business-technology$article$, $article$What is business technology? A plain guide for business owners$article$, $article$Business technology explained simply: the main types, why it matters for small businesses, and how to adopt it without overspending.$article$, $article$Business technology is the software, systems and online services a company uses to run and grow. It includes accounting and ERP systems, point of sale, websites, domain names, email, hosting, data and reporting. Good business technology replaces paper and scattered spreadsheets with connected systems, so owners can see sales, stock and finances clearly and make better decisions.

## Business technology is not just "IT"

IT is often thought of as computers, networks and printers. Business technology is broader: it is about how information flows through the business. When a sale is recorded, does it update stock? Does it reach the accounts? Can the owner see the result the same day? Those are business technology questions.

## The main types of business technology

- Business management systems (ERP): one system for finance, sales, purchasing, inventory and payroll.
- Accounting software: the ledger, receivables, payables and financial reports.
- Online presence: a domain name, business email, a website, and hosting to keep them online.
- Reporting and dashboards: a clear view of sales, expenses, stock and cash.
- Communication and collaboration tools: email, shared calendars and documents.
- Security and support: backups, SSL certificates, malware protection, and someone to call when something breaks.

## Why it matters for small and growing businesses

Small businesses often feel technology is for large companies. In practice, the smaller the team, the more each hour matters. Business technology helps by:

- Removing double entry, where the same sale is written in a notebook, a spreadsheet and the accounts.
- Showing problems early, such as stock running out or customers who have stopped paying.
- Making the business look professional, with a real website and an email address on your own domain.
- Making growth easier, because new staff learn one system instead of many habits.

## How to adopt business technology without overspending

1. Write down the three tasks that waste the most time or cause the most mistakes.
2. Choose technology that solves those tasks first, not the one with the most features.
3. Make sure your data stays yours and can be exported.
4. Train the people who will use the system every day, not only the manager.
5. Review after a few months and add the next layer.

## Business technology in Somalia

Businesses in Somalia have particular needs: mobile money payments, .so domains, and support in Somali. Baciid Enterprise is a Somali ICT and business technology company that brings these together: ERP and accounting systems, TimeSheet Accountant, websites, domains, hosting, email and IT support, from one team. To see what would fit your business, book a free demo or contact us at info@baciid.com.$article$, $article$Technology Insights$article$, 'PUBLISHED', TIMESTAMP '2026-11-26 08:00:00', TIMESTAMP '2026-11-26 08:00:00', CURRENT_TIMESTAMP, false, ARRAY[$article$Business technology$article$,$article$Small business$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-how-to-register-a-so-domain$article$, $article$how-to-register-a-so-domain$article$, $article$How to register a .so domain for your business$article$, $article$A step-by-step guide to choosing and registering a .so domain, checking if a name is taken, and putting it to work.$article$, $article$A .so domain is the internet address ending for Somalia, like yourbusiness.so. It tells customers at a glance that your business is Somali, and it is often easier to get the exact name you want than with .com. You can search for and register a .so domain online at baciid.com in a few minutes.

## Why choose a .so domain?

- It shows customers you are a Somali business.
- Short, memorable names are more often still available than on .com.
- It works exactly like any other domain: for a website, for business email, or both.

Many businesses register both the .so and the .com version of their name, so nobody else can take the other one.

## Step by step: registering a .so domain with Baciid

1. Go to baciid.com/cloud/domains and type the name you want, for example yourbusiness.so.
2. Check the result. If the name is available, add it to your cart. If it is taken, the search suggests other extensions such as .com or .net.
3. Choose hosting if you also want a website and business email, or continue with the domain only.
4. Create your Baciid account and place the order.
5. Pay with EVC Plus, ZAAD, eDahab or Premier Wallet, then enter the transaction reference on your invoice in the client area.
6. Once the payment is confirmed, the domain is registered and appears in your Baciid account, where you can manage it with your hosting and email.

## What does a .so domain cost?

At Baciid, a .so domain is priced per year, and the current price is shown in the domain search before you buy. Domains renew every year, so keep the renewal date in mind; your account shows it.

## Is the name already taken?

Use the WHOIS lookup at baciid.com/cloud/domains/whois to see whether a domain is registered, when it was registered, and when it expires. If a name you want is taken, try a shorter version, add a word that describes your business, or choose another extension.

## After you register

A domain on its own does not show a website. To put it to work:

- Add web hosting so the domain shows your website.
- Set up business email, for example info@yourbusiness.so.
- Install WordPress or ask us to build your website.

## Tips for choosing a good domain name

- Keep it short and easy to spell.
- Avoid hyphens and numbers where possible.
- Make sure it matches your business name or what you do.
- Say it out loud: if people mishear it, choose another.

Ready to start? Search for your .so domain at baciid.com/cloud/domains, or contact our team if you would like help choosing a name.$article$, $article$Cloud & Hosting Guides$article$, 'PUBLISHED', TIMESTAMP '2026-11-26 08:00:00', TIMESTAMP '2026-11-26 08:00:00', CURRENT_TIMESTAMP, false, ARRAY[$article$Domains$article$,$article$.so$article$,$article$Somalia$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-what-is-erp$article$, $article$what-is-erp$article$, $article$What is ERP, and does your business need one?$article$, $article$ERP explained: how it works, the signs your business needs one, and how to implement it successfully.$article$, $article$ERP, short for enterprise resource planning, is software that runs the core of a business in one connected system: finance and accounting, sales and invoicing, purchasing, inventory, payroll and reporting. Instead of separate notebooks, spreadsheets and tools, everyone works from one source of truth, and management sees the whole business in one place.

## How ERP works

An ERP system is made of modules that share the same data. When a sale is recorded, the system updates stock, creates the invoice, records the payment or the amount owed, and posts the result to the accounts automatically. Nobody has to type the same information twice.

Typical modules include:

- Accounting and finance: ledger, income and expenses, receivables and payables.
- Sales and invoicing: customers, quotes, invoices and receipts.
- Purchasing: suppliers, purchase orders and payments.
- Inventory: products, stock levels and stock movement.
- Payroll: employee records and salary processing.
- Reporting: dashboards for sales, expenses, stock and cash.

## Signs your business needs an ERP

- You don't know your true stock level without counting it.
- Sales, stock and accounts are kept in different places and rarely agree.
- Month-end and year-end take weeks because records must be gathered and checked by hand.
- You find out about unpaid customer balances too late.
- Adding a new branch or staff member means more confusion, not more sales.

If two or more of these sound familiar, a connected system will likely save you time and money.

## ERP for small businesses

ERP is not only for large companies. A shop, a restaurant or a property business benefits in the same way: clear numbers every day and less time spent reconciling records. The key is to start with the modules you need now, and add the rest as you grow.

## How to implement ERP successfully

1. Discover: map how the business actually works today, including the informal workarounds.
2. Design: configure the modules around those real workflows rather than forcing people to change everything at once.
3. Implement: move your existing data, train the team, and go live.
4. Support: review and refine after go-live, and extend the system as the business grows.

## ERP from Baciid

Baciid Enterprise implements ERP systems for businesses in Somalia and offers TimeSheet Accountant, our own business and financial management software for retail, restaurants, real estate and custom business systems. Book a free demo at baciid.com to see how it would work for your business.$article$, $article$Technology Insights$article$, 'PUBLISHED', TIMESTAMP '2026-11-26 08:00:00', TIMESTAMP '2026-11-26 08:00:00', CURRENT_TIMESTAMP, false, ARRAY[$article$ERP$article$,$article$TimeSheet Accountant$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-connecting-operations-to-your-accounting-core$article$, $article$connecting-operations-to-your-accounting-core$article$, $article$Connecting daily operations to your accounting core$article$, $article$Why connected systems turn everyday business activity into information management can actually use.$article$, $article$Every sale, purchase, payment and stock movement is a financial event. When daily operations are connected to the accounting core, these events become reliable information automatically. When they are not, the accounts are always behind, and decisions are made on guesswork.

## The problem with disconnected records

In many businesses, sales are written in one place, stock is counted in another, and the accountant receives a summary at the end of the month. By then, mistakes are hard to trace: a missing invoice, a payment recorded twice, stock that left the shelf without a sale. Every month-end becomes an investigation.

## What "connected" means

A connected business records each event once, at the moment it happens, in a system that updates everything it affects:

- A sale reduces stock, creates the invoice and updates what the customer owes.
- A purchase increases stock and records what you owe the supplier.
- A payment updates the cash position and clears the right balance.
- All of it posts to the accounts without anyone retyping it.

## The benefits for management

- One version of the truth: sales, stock and finance agree because they come from the same records.
- Faster closing: month-end becomes a review, not a reconstruction.
- Earlier warnings: you see falling margins, slow-moving stock or overdue customers while you can still act.
- Better decisions: reports reflect today, not last month.

## How to get there

1. List the activities that create financial events: sales, purchases, payments, payroll, stock adjustments.
2. Decide where each one is recorded today, and by whom.
3. Choose a system with an accounting core that the other activities feed into.
4. Move one area at a time, starting with the one that causes the most errors.
5. Train the people who record the events; the system is only as good as the data entered.

## Where Baciid fits

Baciid Enterprise builds connected business systems for businesses in Somalia. Our ERP solutions and TimeSheet Accountant link sales, purchasing, inventory and payroll to one accounting core, with dashboards for management. Our audit and accounting team can also help clean up existing records before you switch.$article$, $article$Technology Insights$article$, 'PUBLISHED', TIMESTAMP '2026-09-01 08:00:00', TIMESTAMP '2026-09-01 08:00:00', CURRENT_TIMESTAMP, false, ARRAY[$article$Accounting$article$,$article$ERP$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-choosing-the-right-hosting-for-your-business$article$, $article$choosing-the-right-hosting-for-your-business$article$, $article$Choosing the right hosting for your business website$article$, $article$A simple framework for matching a hosting package to the size and goals of your website.$article$, $article$Web hosting is the service that keeps your website and business email online. The right hosting plan depends on how many websites you run, how much traffic you expect, and how much control you need. For most small and medium businesses, shared hosting with business email is the right place to start.

## The three main types of hosting

### Shared hosting

Your website runs on a server shared with other sites, managed by the provider. It is the most affordable option and needs no technical knowledge. It suits company websites, portfolios and small online shops.

### WordPress hosting

Shared hosting tuned for WordPress, the most widely used website platform. It is a good choice if you want to edit your own pages and blog posts without a developer.

### VPS hosting

A virtual private server gives you dedicated resources and full control. It suits larger websites, custom applications and teams with technical staff.

## Questions to ask before you choose

- How many websites will you host now, and in a year?
- Do you need business email on your domain? Most businesses do.
- Is an SSL certificate included? It should be: it secures your site and shows the padlock in the browser.
- Are there backups and malware protection?
- What happens when you outgrow the plan? Upgrading should be simple.
- What does the plan cost at renewal, not just in the first year?

## A simple rule of thumb

- One or two company websites with email: shared hosting.
- A website you will update yourself, often: WordPress hosting.
- A custom application or heavy traffic: VPS hosting.

## Hosting with Baciid

Baciid Cloud offers shared, WordPress and VPS hosting, with business email, free SSL, malware detection and free migration from your old host on supported plans. You manage your hosting, domains and email from one Baciid account and can pay with local mobile money. Compare plans at baciid.com/cloud/hosting, or talk to our team for advice.$article$, $article$Cloud & Hosting Guides$article$, 'PUBLISHED', TIMESTAMP '2026-08-20 08:00:00', TIMESTAMP '2026-08-20 08:00:00', CURRENT_TIMESTAMP, false, ARRAY[$article$Hosting$article$,$article$Websites$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-getting-ready-for-year-end-account-closing$article$, $article$getting-ready-for-year-end-account-closing$article$, $article$Getting ready for year-end account closing$article$, $article$Preparation steps that make period-end and year-end closing smoother and more accurate.$article$, $article$Year-end closing is the process of finalizing a business's financial records for the year: checking that every transaction is recorded, reconciling balances, and preparing the financial statements. Good preparation makes closing faster, cheaper and more accurate, and gives you numbers you can rely on for the year ahead.

## Why preparation matters

Problems found at year-end are usually small mistakes that went unnoticed for months: an unrecorded expense, a bank charge never entered, stock that does not match the books. Fixing them in December means digging through a whole year. Fixing them monthly takes minutes.

## A year-end checklist

1. Reconcile every bank and mobile money account, so the books match the statements.
2. Review customer balances: chase overdue amounts and decide what cannot be collected.
3. Review supplier balances and make sure all bills for the year are recorded.
4. Count stock and adjust the records to match what is actually on hand.
5. Record fixed assets bought during the year, and depreciation.
6. Check payroll records and any amounts still owed to staff.
7. Record accruals and prepayments, so income and costs fall in the right year.
8. Review unusual or large transactions and keep the supporting documents.
9. Prepare the trial balance, then the profit and loss and balance sheet.
10. Back up your records before you lock the period.

## Habits that make next year easier

- Reconcile monthly instead of yearly.
- Keep receipts and invoices with the transaction, digitally if you can.
- Use a system where sales, purchases and stock feed the accounts automatically.
- Close each month with a short review of the main balances.

## How Baciid can help

Baciid Enterprise provides audit and accounting services, including reconciliation, financial review and year-end account closing, for businesses in Somalia. If your records need work before closing, we can help bring them up to date, and our TimeSheet Accountant software can keep them accurate throughout the next year.$article$, $article$Accounting & Finance$article$, 'PUBLISHED', TIMESTAMP '2026-08-05 08:00:00', TIMESTAMP '2026-08-05 08:00:00', CURRENT_TIMESTAMP, false, ARRAY[$article$Accounting$article$,$article$Year-end$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "BlogPost" ("id","slug","title","excerpt","body","category","status","publishedAt","createdAt","updatedAt","featured","tags","authorName")
VALUES ($article$builtin-building-a-credible-business-website$article$, $article$building-a-credible-business-website$article$, $article$What makes a business website feel credible$article$, $article$The structure, clarity, and details that help a website build trust with real customers.$article$, $article$A credible business website answers three questions quickly: who you are, what you offer, and how to reach you. It loads fast, works on a phone, uses your own domain and email, and shows real, specific information instead of vague promises.

## First impressions

Visitors decide within seconds whether to trust a website. They look for:

- A clear headline that says what the business does.
- A professional design that works well on mobile phones.
- A secure connection, shown by the padlock (an SSL certificate).
- A domain name that matches the business, such as yourbusiness.so or yourbusiness.com.

## Content that builds trust

- Specific services, with what each one includes, instead of a long list of buzzwords.
- Real contact details: phone or WhatsApp, an email on your own domain, and your location.
- Clear next steps: a contact form, a booking button, or a phone number to call.
- An about page with the story and people behind the business.
- Up-to-date information: old prices or dates make visitors doubt the rest.

## Details that are easy to miss

- An email address on your domain, like info@yourbusiness.so, rather than a free email account.
- Fast loading: compress images and choose reliable hosting.
- Working links and forms; test them regularly.
- A privacy policy that explains how you use visitors' information.
- Clear page titles and descriptions, so the site appears properly in Google.

## Credibility and search engines

The same things that build trust with people help with search engines and AI assistants: clear answers, accurate details, and pages that explain exactly what you do and where. A website that states plainly "we provide X in Somalia" is easier for Google and AI tools to recommend.

## How Baciid can help

Baciid Enterprise designs and builds business websites, registers domains, and provides hosting with business email and SSL, for businesses in Somalia. Whether you need a simple company website or a custom web platform, we can help you launch something your customers will trust.$article$, $article$Business Guides$article$, 'PUBLISHED', TIMESTAMP '2026-07-18 08:00:00', TIMESTAMP '2026-07-18 08:00:00', CURRENT_TIMESTAMP, false, ARRAY[$article$Websites$article$,$article$Branding$article$]::TEXT[], 'Baciid Enterprise')
ON CONFLICT ("slug") DO NOTHING;
