/** Pure text edits for adding/removing <LetItSnow /> in a Next.js layout or _app file. */

export type EntryKind = "app" | "pages";

export type EditResult =
  | { ok: true; code: string }
  | { ok: false; reason: "already" | "no-anchor" | "absent" };

export const IMPORT_LINE = 'import { LetItSnow } from "react-let-it-snow";';
const TAG = "<LetItSnow />";

const IMPORT_RE = /^import\s[\s\S]*?["'][^"'\n]+["'];?[ \t]*$/gm;
const DIRECTIVE_RE = /^\s*(["'])use (?:client|server)\1;?[ \t]*\n/;
const BODY_RE = /^([ \t]*)(.*?)<body\b[^>]*>/m;
const COMPONENT_RE = /<Component\s+\{\.\.\.pageProps\}\s*\/>/;
/** A self-closing <LetItSnow … /> with or without options; never crosses into another tag. */
const ANY_TAG = "<LetItSnow\\b[^<]*?\\/>";
const ANY_TAG_RE = new RegExp(ANY_TAG);
const WRAPPED_RE = new RegExp(`<>${ANY_TAG}(<Component\\s+\\{\\.\\.\\.pageProps\\}\\s*\\/>)<\\/>`);
const TAG_LINE_RE = new RegExp(`\\n[ \\t]*${ANY_TAG}`);

/** An import from the package (not just its name in a comment or string). */
const PACKAGE_IMPORT_RE = /\bfrom\s*["']react-let-it-snow["']/;

function hasSnow(code: string): boolean {
  return PACKAGE_IMPORT_RE.test(code) || code.includes("<LetItSnow");
}

function addImport(code: string): string {
  let lastEnd = -1;
  for (const m of code.matchAll(IMPORT_RE)) lastEnd = (m.index ?? 0) + m[0].length;
  if (lastEnd >= 0) return `${code.slice(0, lastEnd)}\n${IMPORT_LINE}${code.slice(lastEnd)}`;
  const directive = code.match(DIRECTIVE_RE);
  const at = directive ? directive[0].length : 0;
  return `${code.slice(0, at)}${IMPORT_LINE}\n${code.slice(at)}`;
}

function addToBody(code: string, tag: string): string | null {
  const m = code.match(BODY_RE);
  if (!m || m.index === undefined) return null;
  const end = m.index + m[0].length;
  // <body> on its own line: put the snow on the next line. Inline <body>…</body>: keep it inline.
  if (code[end] !== "\n" && code[end] !== "\r") return `${code.slice(0, end)}${tag}${code.slice(end)}`;
  const indent = `${m[1] ?? ""}  `;
  return `${code.slice(0, end)}\n${indent}${tag}${code.slice(end)}`;
}

function addToApp(code: string, tag: string): string | null {
  if (!COMPONENT_RE.test(code)) return null;
  return code.replace(COMPONENT_RE, (c) => `<>${tag}${c}</>`);
}

/** Add the import and the <LetItSnow /> element (`tag` may carry options). */
export function addSnow(code: string, kind: EntryKind, tag: string = TAG): EditResult {
  if (hasSnow(code)) return { ok: false, reason: "already" };
  const withTag = kind === "app" ? addToBody(code, tag) : addToApp(code, tag);
  if (withTag === null) return { ok: false, reason: "no-anchor" };
  return { ok: true, code: addImport(withTag) };
}

/** Swap the existing <LetItSnow … /> for `tag` (new options); everything else stays. */
export function findTag(code: string): string | null {
  return code.match(ANY_TAG_RE)?.[0] ?? null;
}

export function replaceTag(code: string, tag: string): EditResult {
  if (!ANY_TAG_RE.test(code)) return { ok: false, reason: "absent" };
  return { ok: true, code: code.replace(ANY_TAG_RE, tag) };
}

/** Undo addSnow exactly. */
export function removeSnow(code: string): EditResult {
  if (!hasSnow(code)) return { ok: false, reason: "absent" };
  let out = code;
  if (out.includes(`\n${IMPORT_LINE}`)) out = out.replace(`\n${IMPORT_LINE}`, "");
  else out = out.replace(`${IMPORT_LINE}\n`, "");
  if (WRAPPED_RE.test(out)) out = out.replace(WRAPPED_RE, "$1");
  else if (TAG_LINE_RE.test(out)) out = out.replace(TAG_LINE_RE, "");
  else out = out.replace(ANY_TAG_RE, "");
  return { ok: true, code: out };
}
