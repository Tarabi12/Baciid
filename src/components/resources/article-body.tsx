import { extractHeadings } from "@/lib/blog-text";

/**
 * Renders an article body written in a small subset of Markdown:
 *   "## Heading" / "### Subheading", "- item" lists, "1. item" numbered lists,
 *   and plain paragraphs separated by blank lines.
 * Real headings and lists help readers skim and help search engines and AI
 * assistants pick out the answer to a question.
 */
export function ArticleBody({ text }: { text: string }) {
  const ids = extractHeadings(text).map((h) => h.id);
  let next = 0;
  const blocks = text
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 text-[1.075rem] leading-[1.85] text-foreground/85">
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) {
          return (
            <h2 key={i} id={ids[next++]} className="!mt-12 scroll-mt-28 font-display text-2xl leading-snug text-foreground sm:text-[1.7rem]">
              {block.slice(3)}
            </h2>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h3 key={i} id={ids[next++]} className="!mt-9 scroll-mt-28 font-display text-xl leading-snug text-foreground">
              {block.slice(4)}
            </h3>
          );
        }
        const lines = block.split("\n").map((l) => l.trim());
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="list-disc space-y-2 pl-6 marker:text-plum-600">
              {lines.map((l, j) => (
                <li key={j}>{l.slice(2)}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol key={i} className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-plum-600">
              {lines.map((l, j) => (
                <li key={j}>{l.replace(/^\d+\.\s/, "")}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={i} className="whitespace-pre-wrap text-pretty">
            {block}
          </p>
        );
      })}
    </div>
  );
}
