import type {ReactElement} from "react";
import sanitizeHtml from "sanitize-html";

interface SafeHtmlContentProps {
  html: string | null | undefined;
  className?: string;
}

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "ul",
    "ol",
    "li",
    "h2",
    "h3",
    "h4",
    "a",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      rel: "noopener noreferrer",
      target: "_blank",
    }),
  },
};

export function SafeHtmlContent({
  html,
  className = "",
}: SafeHtmlContentProps): ReactElement | null {
  if (!html || html.trim() === "") {
    return null;
  }

  const clean = sanitizeHtml(html, SANITIZE_OPTIONS);

  return (
    <div
      className={`space-y-3 text-sm leading-relaxed text-slate-700 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-blue-700 [&_a]:underline ${className}`}
      dangerouslySetInnerHTML={{__html: clean}}
    />
  );
}
