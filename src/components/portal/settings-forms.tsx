"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { updateProfileAction, updateCompanyAction, updatePasswordAction, type FormState } from "@/lib/portal/actions";
import { Button } from "@/components/ui/button";

const field =
  "h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12 disabled:opacity-60";
const label = "mb-1.5 block text-sm font-semibold text-foreground";

function Feedback({ state }: { state: FormState }) {
  if (state?.error) {
    return (
      <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
        {state.error}
      </p>
    );
  }
  if (state?.success) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-plum-600/30 bg-plum-600/10 px-4 py-2.5 text-sm font-medium text-plum-700">
        <CheckCircle2 className="size-4" /> {state.success}
      </p>
    );
  }
  return null;
}

export function ProfileForm({
  defaults,
}: {
  defaults: { name: string; email: string; phone: string };
}) {
  const [state, action, pending] = useActionState(updateProfileAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Feedback state={state} />
      <div>
        <label htmlFor="name" className={label}>Full name</label>
        <input id="name" name="name" defaultValue={defaults.name} required className={field} />
      </div>
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" type="email" defaultValue={defaults.email} disabled className={field} />
        <p className="mt-1 text-xs text-muted-foreground">Contact support to change your email.</p>
      </div>
      <div>
        <label htmlFor="phone" className={label}>Phone <span className="font-normal text-muted-foreground">(optional)</span></label>
        <input id="phone" name="phone" type="tel" defaultValue={defaults.phone} placeholder="+252 ..." className={field} />
      </div>
      <div className="pt-1">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
      </div>
    </form>
  );
}

export function CompanyForm({
  defaults,
}: {
  defaults: { company: string; industry: string; country: string; website: string };
}) {
  const [state, action, pending] = useActionState(updateCompanyAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Feedback state={state} />
      <div>
        <label htmlFor="company" className={label}>Company name</label>
        <input id="company" name="company" defaultValue={defaults.company} required placeholder="Your business" className={field} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="industry" className={label}>Industry <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id="industry" name="industry" defaultValue={defaults.industry} placeholder="e.g. Retail" className={field} />
        </div>
        <div>
          <label htmlFor="country" className={label}>Country</label>
          <input id="country" name="country" defaultValue={defaults.country || "Somalia"} className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="website" className={label}>Website <span className="font-normal text-muted-foreground">(optional)</span></label>
        <input id="website" name="website" type="url" defaultValue={defaults.website} placeholder="https://" className={field} />
      </div>
      <div className="pt-1">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save company"}</Button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Feedback state={state} />
      <div>
        <label htmlFor="current" className={label}>Current password</label>
        <input id="current" name="current" type="password" autoComplete="current-password" required className={field} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="next" className={label}>New password</label>
          <input id="next" name="next" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className={field} />
        </div>
        <div>
          <label htmlFor="confirm" className={label}>Confirm new password</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} className={field} />
        </div>
      </div>
      <div className="pt-1">
        <Button type="submit" disabled={pending}>{pending ? "Updating…" : "Change password"}</Button>
      </div>
    </form>
  );
}
