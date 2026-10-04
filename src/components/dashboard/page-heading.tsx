import type { ReactNode } from "react";
import { PageHeader } from "./kit";

/** Backwards-compatible alias for PageHeader (used across admin pages). */
export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return <PageHeader title={title} description={description} actions={actions} />;
}
