// Tiny markdown subset: paragraphs, **bold**, *italic*, [text](url).
// Escapes everything first, so content can never inject HTML.
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(s: string) {
  return esc(s)
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/(?!\/))[^\s)]*)\)/g, (_, text, href) => {
      const ext = href.startsWith("http");
      return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
}

export function toHtml(md: string) {
  return md
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${inline(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export const toText = (md: string) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*+/g, "");

// Plain text for search results, cut between words.
export function excerpt(md: string, max = 160) {
  const text = toText(md).replace(/\s+/g, " ").trim();
  return text.length <= max ? text : text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[\s,.;:]+$/, "") + "…";
}
