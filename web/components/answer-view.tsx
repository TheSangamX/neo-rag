import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import type { Source } from "@/lib/api";

const NOT_FOUND = "I could not find";

// Turns "[1]", "[1][2]" and "[1, 2]" into links that jump to the matching source below.
function linkCitations(text: string, id: string) {
  return text.replace(/\[(\d+(?:\s*,\s*\d+)*)\](?!\()/g, (_match, numbers: string) =>
    numbers
      .split(",")
      .map((n) => `[${n.trim()}](#src-${id}-${n.trim()})`)
      .join(""),
  );
}

function domain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function formatDate(date: string, basis: Source["date_basis"]) {
  const formatted = new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (basis === "accessed") return `No date on page, read ${formatted}`;
  if (basis === "approximate") return `About ${formatted}`;
  return formatted;
}

export function AnswerView({ id, answer, sources }: { id: string; answer: string; sources: Source[] }) {
  const isGap = answer.trim().startsWith(NOT_FOUND);

  return (
    <div className="answer">
      {isGap ? (
        <p className="gap-note">
        {answer.trim().replace(/\s*\[\d+(?:\s*,\s*\d+)*\]/g, "")} The assistant only answers from public documents, so it says so instead of guessing.
        </p>
      ) : (
        <div className="prose">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              a({ href, children }) {
                if (href?.startsWith(`#src-${id}-`)) {
                  return (
                    <sup>
                      <a className="cite" href={href} aria-label={`Source ${String(children)}`}>
                        {children}
                      </a>
                    </sup>
                  );
                }
                return (
                  <a href={href} target="_blank" rel="noreferrer">
                    {children}
                  </a>
                );
              },
            }}
          >
            {linkCitations(answer, id)}
          </Markdown>
        </div>
      )}

      {sources.length > 0 && (
        <ol className="sources" aria-label="Sources">
          {sources.map((source) => (
            <li key={source.number} id={`src-${id}-${source.number}`} className="source">
              <span className="source-number">{source.number}</span>
              <div>
                <a href={source.url} target="_blank" rel="noreferrer" className="source-title">
                  {source.title}
                </a>
                <p className="source-meta">
                  {domain(source.url)}, {formatDate(source.date, source.date_basis)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
