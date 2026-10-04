import { redirect } from "next/navigation";

/** Old settings URL — kept so existing links keep working. */
export default function SettingsRedirect() {
  redirect("/portal/account");
}
