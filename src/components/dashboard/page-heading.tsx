export function PageHeading({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-8">
      <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
      {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
    </header>
  );
}
