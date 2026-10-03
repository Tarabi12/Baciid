import { Construction } from "lucide-react";

export function ComingSoon({ note }: { note?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
        <Construction className="size-6" strokeWidth={1.8} />
      </span>
      <p className="mt-4 font-display text-lg font-semibold text-foreground">Coming soon</p>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
        {note ?? "This area is part of a later build phase and will be enabled soon."}
      </p>
    </div>
  );
}
