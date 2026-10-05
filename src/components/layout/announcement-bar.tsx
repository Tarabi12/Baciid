"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

/**
 * Dismissible site announcement shown above the header on marketing pages.
 * The message comes from CMS (site.announcement). Dismissal is remembered per
 * message in localStorage, so editing the text shows it again.
 */
export function AnnouncementBar({ message }: { message: string }) {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem("baciid-announce") === message);
    } catch {
      setDismissed(false);
    }
  }, [message]);

  if (!message || !message.trim()) return null;
  if (pathname.startsWith("/portal") || pathname.startsWith("/admin")) return null;
  if (dismissed) return null;

  return (
    <div data-site-chrome className="relative border-b border-plum-600/20 bg-plum-600/10 px-10 py-2 text-center text-sm font-medium text-plum-700">
      <span>{message}</span>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => {
          try {
            localStorage.setItem("baciid-announce", message);
          } catch {}
          setDismissed(true);
        }}
        className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-plum-700 transition-colors hover:bg-plum-600/15"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
