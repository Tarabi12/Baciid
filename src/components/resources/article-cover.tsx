import { Icon, type IconName } from "@/components/ui/icon";
import { resourceCategories } from "@/lib/content/resources";
import { cn } from "@/lib/utils";

export function categoryIcon(category: string): IconName {
  return resourceCategories.find((c) => c.name === category)?.icon ?? "file";
}

/**
 * Branded cover for an article: deep violet with a dot grid and the category
 * mark. Used instead of stock photos so every post looks consistent.
 */
export function ArticleCover({ category, className, large = false }: { category: string; className?: string; large?: boolean }) {
  return (
    <div
      className={cn("relative isolate flex items-end overflow-hidden bg-[#140a22] text-white", large ? "p-8 sm:p-10" : "p-5", className)}
      aria-hidden
    >
      <div
        className="absolute inset-0 text-white/[0.08]"
        style={{ backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1.4px)", backgroundSize: "18px 18px" }}
      />
      <div className="absolute -right-10 -top-10 size-44 rounded-full bg-plum-600/25 blur-2xl" />
      <div className="relative flex items-center gap-3">
        <span className={cn("flex items-center justify-center rounded-lg border border-white/15 bg-white/[0.08] text-plum-200", large ? "size-12" : "size-9")}>
          <Icon name={categoryIcon(category)} className={large ? "size-6" : "size-[18px]"} />
        </span>
        <span className={cn("font-medium uppercase tracking-[0.14em] text-white/70", large ? "text-[12px]" : "text-[11px]")}>{category}</span>
      </div>
    </div>
  );
}
