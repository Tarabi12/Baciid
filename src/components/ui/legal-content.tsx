export type LegalSection = { heading: string; body: string[] };

export function LegalContent({ sections }: { sections: LegalSection[] }) {
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div className="rounded-2xl border border-dashed border-border-strong bg-surface-muted p-5 text-sm text-muted-foreground">
        <strong className="font-medium text-foreground">Placeholder document.</strong> This
        is template legal copy for layout purposes and is not legal advice. Replace it with
        your finalized policy before publishing.
      </div>
      {sections.map((section) => (
        <section key={section.heading}>
          <h2 className="font-display text-xl font-semibold">{section.heading}</h2>
          {section.body.map((p, i) => (
            <p key={i} className="mt-3 leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
