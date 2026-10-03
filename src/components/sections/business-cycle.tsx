import { businessCycle } from "@/lib/content/timesheet";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export function BusinessCycle({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const dark = variant === "dark";
  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-x-1 gap-y-3", className)}>
      {businessCycle.map((step, i) => (
        <div key={step} className="flex items-center gap-1">
          <span
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium",
              dark
                ? "border-white/15 bg-white/5 text-white"
                : "border-border bg-surface text-foreground",
            )}
          >
            {step}
          </span>
          {i < businessCycle.length - 1 && (
            <Icon
              name="arrow"
              className={cn("size-4", dark ? "text-accent-300" : "text-plum-600")}
            />
          )}
        </div>
      ))}
    </div>
  );
}
