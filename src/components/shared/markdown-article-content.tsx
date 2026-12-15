import * as React from "react";

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={keyIdx++} className="font-bold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      tokens.push(
        <em key={keyIdx++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
      if (linkMatch) {
        tokens.push(
          <a
            key={keyIdx++}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        tokens.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

export function MarkdownArticleContent({ content }: { content: string }) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return (
      <p className="text-sm font-medium text-muted-foreground">
        Belum ada konten artikel untuk ditampilkan.
      </p>
    );
  }

  return (
    <div className="space-y-4 text-sm font-medium leading-relaxed text-zinc-700 sm:text-base">
      {blocks.map((block, idx) => {
        const imgMatch = block.match(/^!\[([^\]]*)\]\(((?:https?:\/\/|\/)[^)\s]+)\)$/);
        if (imgMatch) {
          return (
            <figure key={idx} className="my-5 overflow-hidden rounded-2xl border border-border bg-secondary/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgMatch[2]}
                alt={imgMatch[1] || "Ilustrasi berita"}
                className="max-h-[420px] w-full object-cover"
              />
              {imgMatch[1] && (
                <figcaption className="border-t border-border px-4 py-2.5 text-xs font-medium text-zinc-600">
                  {imgMatch[1]}
                </figcaption>
              )}
            </figure>
          );
        }

        if (block.startsWith("### ")) {
          return (
            <h3 key={idx} className="pt-2 text-lg font-bold tracking-tight text-foreground">
              {renderInlineMarkdown(block.slice(4))}
            </h3>
          );
        }

        if (block.startsWith("## ")) {
          return (
            <h2 key={idx} className="pt-3 text-xl font-bold tracking-tight text-foreground">
              {renderInlineMarkdown(block.slice(3))}
            </h2>
          );
        }

        if (block.startsWith("> ")) {
          const quoteText = block
            .split("\n")
            .map((l) => l.replace(/^>\s?/, ""))
            .join(" ");
          return (
            <blockquote
              key={idx}
              className="rounded-r-2xl border-l-4 border-foreground bg-secondary/60 px-4 py-3 text-sm font-medium italic text-foreground"
            >
              {renderInlineMarkdown(quoteText)}
            </blockquote>
          );
        }

        const lines = block.split("\n").map((l) => l.trim());
        if (lines.every((l) => l.startsWith("- ") || l.startsWith("* "))) {
          return (
            <ul key={idx} className="list-disc space-y-1.5 pl-5 text-zinc-700">
              {lines.map((l, i) => (
                <li key={i}>{renderInlineMarkdown(l.slice(2))}</li>
              ))}
            </ul>
          );
        }

        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol key={idx} className="list-decimal space-y-1.5 pl-5 text-zinc-700">
              {lines.map((l, i) => (
                <li key={i}>{renderInlineMarkdown(l.replace(/^\d+\.\s/, ""))}</li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="leading-relaxed text-zinc-700">
            {renderInlineMarkdown(block.replace(/\n/g, " "))}
          </p>
        );
      })}
    </div>
  );
}
