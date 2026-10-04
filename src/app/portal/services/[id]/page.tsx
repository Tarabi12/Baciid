import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getOwnedService, serviceHref } from "@/lib/portal/data";

/** Generic service URL: forwards to the hosting or domain management page. */
export default async function ServiceRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const service = await getOwnedService(session.user.id, id);
  if (!service) notFound();
  redirect(serviceHref(service));
}
