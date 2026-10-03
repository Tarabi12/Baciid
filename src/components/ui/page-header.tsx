import { Container } from "./container";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-border">
      <Container className="py-16 sm:py-20 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            {eyebrow && (
              <span className="kicker text-plum-700">{eyebrow}</span>
            )}
            <h1 className="mt-6 text-balance text-4xl leading-[1.02] sm:text-5xl lg:text-[3.75rem]">
              {title}
            </h1>
          </div>
          {description && (
            <div className="lg:col-span-4 lg:pb-2">
              <p className="max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-[1.05rem]">
                {description}
              </p>
            </div>
          )}
        </div>
        {children && <div className="mt-10">{children}</div>}
      </Container>
    </section>
  );
}
