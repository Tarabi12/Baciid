import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { footerNav, site } from "@/lib/site";
import type { FooterSettings } from "@/lib/cms";
import { Container } from "@/components/ui/container";
import { CookieSettingsLink } from "./cookie-consent";
import { Logo } from "@/components/ui/logo";
import { BrandIcon } from "@/components/ui/brand-icons";
import { NewsletterForm } from "./newsletter-form";
import { FooterPattern } from "./footer-pattern";

const DEFAULT_SETTINGS: FooterSettings = { email: site.email, phone: "+252617561444", location: site.location, social: [] };

export function Footer({ settings = DEFAULT_SETTINGS }: { settings?: FooterSettings }) {
  const year = new Date().getFullYear();
  const columns = Object.entries(footerNav).filter(([group]) => group !== "Legal");
  const legal = footerNav.Legal;
  const whatsapp = settings.phone.replace(/[^\d]/g, "");

  return (
    <footer className="relative isolate overflow-hidden bg-[#140a22] text-white">
      <FooterPattern />

      <Container className="relative">
        {/* Newsletter */}
        <div className="grid gap-8 py-14 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-16">
          <div className="lg:col-span-6">
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">Newsletter</p>
            <h2 className="mt-3 max-w-lg font-display text-[28px] leading-tight text-white sm:text-[32px]">
              Practical notes for growing businesses.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">
              Accounting, systems and online presence — short, useful updates from the Baciid team, plus news when we launch something new.
            </p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <NewsletterForm />
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Brand + links */}
        <div className="grid gap-12 py-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Logo inverse />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">{site.description}</p>

            <ul className="mt-6 space-y-3 text-sm">
              {whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 text-white/80 transition-colors hover:text-white"
                  >
                    <BrandIcon name="whatsapp" className="size-4 text-[#25D366]" />
                    {settings.phone}
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2.5 text-white/80 transition-colors hover:text-white">
                  <Mail className="size-4 text-white/45" strokeWidth={1.75} />
                  {settings.email}
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5 text-white/80">
                <MapPin className="size-4 text-white/45" strokeWidth={1.75} />
                {settings.location}
              </li>
            </ul>

            {settings.social.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social media">
                {settings.social.map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.label}
                      title={s.label}
                      className="flex size-8 items-center justify-center rounded-md bg-plum-600 text-white transition-all hover:-translate-y-0.5 hover:bg-plum-500"
                    >
                      <BrandIcon name={s.name} className="size-[14px]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:col-span-8">
            {columns.map(([group, links]) => (
              <div key={group}>
                <h3 className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/45">{group}</h3>
                <ul className="mt-4 space-y-2.5">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-sm text-white/75 transition-colors hover:text-white">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Client area strip */}
        <div className="flex flex-col gap-3 rounded-xl bg-plum-100 px-5 py-4 text-plum-950 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">Already a client? Manage your hosting, domains and invoices in one place.</p>
          <Link href="/portal" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-plum-800 transition-colors hover:text-plum-950">
            Go to your client area
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 py-8 text-[13px] text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {legal.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
            <CookieSettingsLink className="transition-colors hover:text-white" />
          </div>
        </div>
      </Container>
    </footer>
  );
}
