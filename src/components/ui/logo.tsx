import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Baciid Enterprise brand lockup. The light logo is the official asset used
 * exactly as delivered; a reversed variant (near-white wordmark, lighter
 * accent) is shown in dark mode. Pass `inverse` to always use the reversed
 * variant (for use on a dark surface regardless of theme, e.g. the footer).
 */
export function Logo({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center", className)}
      aria-label="Baciid Enterprise, home"
    >
      {inverse ? (
        <Image
          src="/baciid-logo-dark.svg"
          alt="Baciid Enterprise"
          width={160}
          height={59}
          priority
          className="h-9 w-auto"
        />
      ) : (
        <>
          <Image
            src="/baciid-logo.svg"
            alt="Baciid Enterprise"
            width={160}
            height={59}
            priority
            className="only-light h-9 w-auto"
          />
          <Image
            src="/baciid-logo-dark.svg"
            alt="Baciid Enterprise"
            width={160}
            height={59}
            priority
            className="only-dark h-9 w-auto"
          />
        </>
      )}
    </Link>
  );
}
