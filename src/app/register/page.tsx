import { redirect } from "next/navigation";

// Public self-registration is disabled. Accounts are created by the Baciid team
// from the admin back office; visitors are sent to sign in instead.
export default function RegisterPage() {
  redirect("/login");
}
