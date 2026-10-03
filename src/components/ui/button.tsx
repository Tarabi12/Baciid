import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-bold tracking-tight transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  // Brand green by default; hovers to black/white (theme-inverting foreground)
  primary: "bg-plum-600 text-white hover:bg-foreground hover:text-background",
  secondary: "bg-plum-600 text-white hover:bg-foreground hover:text-background",
  outline: "border border-border-strong bg-transparent text-foreground hover:border-foreground hover:bg-foreground hover:text-background",
  ghost: "text-foreground hover:text-plum-700",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-10 px-5 text-sm",
  lg: "h-11 px-6 text-[0.95rem]",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  withArrow?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Button({
  href,
  variant = "primary",
  size = "md",
  withArrow = false,
  className,
  children,
  ...props
}: CommonProps &
  (
    | ({ href: string } & React.ComponentProps<typeof Link>)
    | ({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>)
  )) {
  const classes = cn(base, variants[variant], sizes[size], "group", className);
  const content = (
    <>
      {children}
      {withArrow && (
        <Icon
          name="arrow"
          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
        />
      )}
    </>
  );

  if (href) {
    const isExternal = /^https?:\/\//.test(href);
    if (isExternal) {
      return (
        <a
          href={href}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
          {...(props as Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">)}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...(props as Omit<React.ComponentProps<typeof Link>, "href">)}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {content}
    </button>
  );
}
