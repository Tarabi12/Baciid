import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { footerNav, site } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { NewsletterForm } from "./newsletter-form";

export function Footer() {
  const year = new Date().getFullYear();
  const columns = Object.entries(footerNav).filter(([group]) => group !== "Legal");
  const legal = footerNav.Legal;

  return (
    <footer className="relative overflow-hidden bg-black text-white">
      <Container>
        {/* Newsletter */}
        <div className="grid gap-8 border-b border-white/10 py-14 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-16">
          <div className="lg:col-span-6">
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">Newsletter</p>
            <h2 className="mt-3 max-w-lg font-display text-[28px] leading-tight text-white sm:text-[32px]">
              Practical notes for growing businesses.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/55">
              Accounting, systems and online presence — short, useful updates from the Baciid team, plus news when we launch something new.
            </p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <NewsletterForm />
          </div>
        </div>

        {/* Links */}
        <div className="grid gap-12 py-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Logo inverse />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">{site.description}</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              <li>
                <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2.5 text-white/75 transition-colors hover:text-white">
                  <Mail className="size-4 text-white/40" strokeWidth={1.75} />
                  {site.email}
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5 text-white/75">
                <MapPin className="size-4 text-white/40" strokeWidth={1.75} />
                {site.location}
              </li>
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:col-span-8">
            {columns.map(([group, links]) => (
              <div key={group}>
                <h3 className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/40">{group}</h3>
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
        <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-white/65">
            Already a client? Manage your hosting, domains and invoices in one place.
          </p>
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white transition-colors hover:text-plum-300"
          >
            Go to your client area
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 py-8 text-[13px] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {legal.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>

      {/* Oversized wordmark, cropped by the page edge */}
      <div aria-hidden className="pointer-events-none select-none">
        <p className="-mb-[0.22em] text-center font-display text-[22vw] font-bold leading-none tracking-tight text-white/[0.035]">
          Baciid
        </p>
      </div>
    </footer>
  );
}
