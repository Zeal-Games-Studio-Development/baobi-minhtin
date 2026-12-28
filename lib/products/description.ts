import { Parser } from "htmlparser2";
import type { Product } from "./types";

const blocks = new Set([
  "address", "article", "blockquote", "br", "div", "figcaption", "figure", "h1", "h2", "h3",
  "h4", "h5", "h6", "hr", "li", "ol", "p", "pre", "section", "table", "td", "th", "tr", "ul",
]);
const omitted = new Set(["script", "style", "template", "textarea"]);

export function plainDescriptionToHtml(value: string) {
  return value.trim().split(/\r?\n(?:[ \t]*\r?\n)+/)
    .map((paragraph) => "<p>" + paragraph.replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>") + "</p>")
    .join("");
}

export function productDescriptionText(product: Pick<Product, "longDescriptionHtml" | "shortDescription">) {
  if (!product.longDescriptionHtml) return product.shortDescription;
  const parts: string[] = [];
  let omittedDepth = 0;
  const parser = new Parser({
    onopentag(tag) {
      if (omitted.has(tag)) omittedDepth++;
      if (!omittedDepth && blocks.has(tag)) parts.push(" ");
    },
    onclosetag(tag) {
      if (omitted.has(tag)) omittedDepth--;
      if (!omittedDepth && blocks.has(tag)) parts.push(" ");
    },
    ontext(text) {
      if (!omittedDepth) parts.push(text);
    },
  });
  parser.end(product.longDescriptionHtml);
  return parts.join("").replace(/\s+/g, " ").trim() || product.shortDescription;
}
