import { marked } from "marked";

/**
 * Markdown → HTML for news bodies.
 *
 * Input is admin-authored, but rendered output must still be safe: raw HTML
 * embedded in the markdown is escaped rather than passed through, so an
 * author (or a compromised admin session) cannot inject scripts into pages.
 * Standard markdown (headings, lists, links, images, tables) renders as usual.
 */

const renderer = new marked.Renderer();

// Escape any raw HTML block/inline token instead of emitting it verbatim.
renderer.html = (token) => {
  const raw = typeof token === "string" ? token : token.text ?? "";
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

// Only allow http(s), mailto, relative and anchor links; block javascript: etc.
const originalLink = renderer.link.bind(renderer);
renderer.link = (token) => {
  const href = (token.href || "").trim();
  if (!/^(https?:|mailto:|\/|#|\.\/|\.\.\/)/i.test(href)) {
    token.href = "#";
  }
  return originalLink(token);
};

const originalImage = renderer.image.bind(renderer);
renderer.image = (token) => {
  const href = (token.href || "").trim();
  if (!/^(https?:|\/)/i.test(href)) {
    token.href = "";
  }
  return originalImage(token);
};

const parseOptions = { renderer, gfm: true, async: false } as const;

/** Render a markdown body to HTML. Never throws; bad input degrades to plain text. */
export function renderMarkdown(source: string): string {
  if (!source) return "";
  try {
    const result = marked.parse(source, parseOptions);
    return typeof result === "string" ? result : "";
  } catch {
    return "";
  }
}
