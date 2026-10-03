import type { UserRole } from "@prisma/client";

/** Roles allowed into the /admin back office. */
export const STAFF_ROLES = ["STAFF", "ADMIN", "SUPERADMIN"] as const;

/** Roles with full administrative control. */
export const ADMIN_ROLES = ["ADMIN", "SUPERADMIN"] as const;

export function canAccessAdmin(role?: UserRole | null): boolean {
  return !!role && (STAFF_ROLES as readonly string[]).includes(role);
}

export function isAdmin(role?: UserRole | null): boolean {
  return !!role && (ADMIN_ROLES as readonly string[]).includes(role);
}

export function isSuperAdmin(role?: UserRole | null): boolean {
  return role === "SUPERADMIN";
}
