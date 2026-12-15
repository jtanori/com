import { parse, type DefaultTreeAdapterMap } from "parse5";
import type { Locale } from "../../src/i18n/profile";

type Element = DefaultTreeAdapterMap["element"];
type Parent = DefaultTreeAdapterMap["parentNode"];

function attr(node: Element, name: string) {
  return node.attrs.find((attribute) => attribute.name === name)?.value;
}

// Parse the server HTML, never execute it. Flight payloads, inert templates
// and raw text containing tag-shaped strings are not rendered controls.
function elements(parent: Parent): Element[] {
  const result: Element[] = [];
  const pending = [...parent.childNodes];
  while (pending.length) {
    const node = pending.pop()!;
    if (!("tagName" in node) || ["template", "script", "style", "noscript"].includes(node.tagName))
      continue;
    if (
      attr(node, "hidden") !== undefined ||
      attr(node, "inert") !== undefined ||
      attr(node, "aria-hidden") === "true" ||
      (node.tagName === "fieldset" && attr(node, "disabled") !== undefined)
    )
      continue;
    result.push(node);
    pending.push(...node.childNodes);
  }
  return result;
}

// LegalPageLayout renders these strings as plain React text, not markup.
function text(node: Element) {
  return node.childNodes
    .map((child) => ("value" in child ? child.value : ""))
    .join("")
    .trim();
}

function hasLegalDocument(nodes: Element[], key: string, locale: Locale): boolean {
  const roots = nodes.filter((node) => attr(node, "data-testid") === "legal-document");
  const root = roots[0];
  if (!root || roots.length !== 1 || attr(root, "data-legal-key") !== key) return false;
  const pack = attr(root, "data-legal-pack");
  const content = elements(root);
  const versions = content.filter((node) => attr(node, "data-testid") === "legal-version");
  const version = versions.length === 1 && /^(.+)@\d+$/.exec(text(versions[0]!));
  return (
    !!pack &&
    !!version &&
    version[1] === `${pack}/${key}/${locale}` &&
    content.some((node) => node.tagName === "h1" && text(node)) &&
    content.some((node) => {
      if (node.tagName !== "section" || !attr(node, "id")) return false;
      const section = elements(node);
      return ["h2", "p"].every((tag) =>
        section.some((child) => child.tagName === tag && text(child)),
      );
    })
  );
}

function hasLogin(nodes: Element[]): boolean {
  return nodes.some((node) => {
    if (node.tagName !== "form") return false;
    const inputs = elements(node).filter(
      (field) =>
        field.tagName === "input" &&
        attr(field, "disabled") === undefined &&
        (attr(field, "form") === undefined || attr(field, "form") === attr(node, "id")),
    );
    return ["email", "password"].every((type) =>
      inputs.some((field) => attr(field, "type") === type && attr(field, "name") === type),
    );
  });
}

/** Only report fixed diagnostics; never put remote text in a release artifact. */
export function storefrontMarkupProblems(
  html: string,
  locale: Locale,
  kind: "page" | "legal" | "login",
  path: string,
): string[] {
  const nodes = elements(parse(html));
  const problems: string[] = [];
  if (!nodes.some((node) => node.tagName === "html" && attr(node, "lang") === locale))
    problems.push("wrong or missing page language");
  if (kind === "legal" && !hasLegalDocument(nodes, path.split("/").at(-1)!, locale))
    problems.push("missing or wrong legal document");
  if (kind === "login" && !hasLogin(nodes)) problems.push("missing sign-in form");
  return problems;
}
