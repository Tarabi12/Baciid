import { Notice } from "@/components/dashboard/kit";

/** Outcome message passed back by admin actions as ?flash=…&ok=1|0. */
export function Flash({ flash, ok }: { flash?: string; ok?: string }) {
  if (!flash) return null;
  return (
    <div className="mb-6">
      <Notice tone={ok === "1" ? "success" : "danger"} title={ok === "1" ? "Done" : "That didn't work"}>
        {flash}
      </Notice>
    </div>
  );
}
