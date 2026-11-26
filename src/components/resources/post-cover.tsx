import { Icon } from "@/components/ui/icon";
import { ArticleCover, categoryIcon } from "./article-cover";
import { cn } from "@/lib/utils";

/** The post's own cover image when it has one, otherwise the branded category cover. */
export function PostCover({
  image,
  category,
  className,
  large = false,
  alt = "",
}: {
  image: string | null;
  category: string;
  className?: string;
  large?: boolean;
  alt?: string;
}) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt={alt} loading="lazy" decoding="async" className={cn("w-full object-cover", className)} />
    );
  }
  return <ArticleCover category={category} large={large} className={className} />;
}

/** Small square thumbnail (sidebar lists): the cover image, or the category mark on brand violet. */
export function PostThumb({ image, category, className }: { image: string | null; category: string; className?: string }) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt="" loading="lazy" decoding="async" className={cn("size-16 shrink-0 rounded-lg object-cover", className)} />
    );
  }
  return (
    <span className={cn("relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#140a22] text-plum-200", className)} aria-hidden>
      <span className="absolute -right-4 -top-4 size-10 rounded-full bg-plum-600/40 blur-md" />
      <Icon name={categoryIcon(category)} className="relative size-6" />
    </span>
  );
}
