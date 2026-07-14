/*
 * services/sanitize.js — allowlist sanitiser for rich-text fields.
 *
 * The rich editors (Quill) produce HTML that is stored in the DB and rendered
 * both in the browser and into the PDF (via Chromium). We restrict it to a
 * small set of safe formatting tags so stored content can never inject scripts
 * or unexpected markup.
 */
const sanitizeHtml = require("sanitize-html");

const OPTIONS = {
  allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "a", "span"],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    span: ["class"],
    ol: ["class"],
    ul: ["class"],
    // Quill 2 marks bullet vs ordered items with data-list on <li>.
    li: ["class", "data-list"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

function cleanRich(html) {
  return sanitizeHtml(String(html == null ? "" : html), OPTIONS).trim();
}

// Treat a value as HTML if it contains any tag; otherwise it's plain text.
function isHtml(s) {
  return /<[a-z][\s\S]*>/i.test(String(s || ""));
}

module.exports = { cleanRich, isHtml };
