import Link from "next/link";
import { footerNav, site } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";

export function Footer() {
  const year = new Date().getFullYear();
  const columns = Object.entries(footerNav).filter(([group]) => group !== "Legal");
  const legal = footerNav.Legal;

  return (
    <footer className="bg-black text-white">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo inverse />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/55">
              {site.description}
            </p>
            <p className="mt-6 max-w-sm font-display text-lg italic leading-snug text-white">
              One partner. Multiple business needs.
              <span className="italic text-plum-400"> Practical solutions.</span>
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {columns.map(([group, links]) => (
              <div key={group}>
                <h3 className="kicker !text-white/45">{group}</h3>
                <ul className="mt-5 space-y-3">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/80 underline-offset-4 transition-colors hover:text-plum-400 hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2 text-sm text-white/55 sm:flex-row sm:items-center sm:gap-5">
            <a href={`mailto:${site.email}`} className="transition-colors hover:text-plum-400">
              {site.email}
            </a>
            <span className="hidden text-white/25 sm:inline">·</span>
            <span>{site.domain}</span>
            <span className="hidden text-white/25 sm:inline">·</span>
            <span>{site.location}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {legal.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-white/55 transition-colors hover:text-plum-400"
              >
                {link.label}
              </Link>
            ))}
            <span className="text-white/25">·</span>
            <span className="text-white/55">
              © {year} {site.name}
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
