"use client";

import { usePathname } from "next/navigation";

/**
 * The current path expressed under the area root ("/portal" or "/admin").
 * On account.baciid.com the browser shows "/domains" while the route is
 * "/portal/domains"; navigation state always compares against the latter.
 */
export function useAreaPathname(root: string): string {
  const p = usePathname() ?? "/";
  if (p === root || p.startsWith(root + "/")) return p;
  return p === "/" ? root : root + p;
}
