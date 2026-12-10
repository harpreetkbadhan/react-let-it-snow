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
const WRAPPED_RE = /<><LetItSnow \/>(<Component\s+\{\.\.\.pageProps\}\s*\/>)<\/>/;
const TAG_LINE_RE = /\n[ \t]*<LetItSnow \/>/;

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

function addToBody(code: string): string | null {
  const m = code.match(BODY_RE);
  if (!m || m.index === undefined) return null;
  const end = m.index + m[0].length;
  // <body> on its own line: put the snow on the next line. Inline <body>…</body>: keep it inline.
  if (code[end] !== "\n" && code[end] !== "\r") return `${code.slice(0, end)}${TAG}${code.slice(end)}`;
  const indent = `${m[1] ?? ""}  `;
  return `${code.slice(0, end)}\n${indent}${TAG}${code.slice(end)}`;
}

function addToApp(code: string): string | null {
  if (!COMPONENT_RE.test(code)) return null;
  return code.replace(COMPONENT_RE, (c) => `<>${TAG}${c}</>`);
}

/** Add the import and the <LetItSnow /> element. */
export function addSnow(code: string, kind: EntryKind): EditResult {
  if (hasSnow(code)) return { ok: false, reason: "already" };
  const withTag = kind === "app" ? addToBody(code) : addToApp(code);
  if (withTag === null) return { ok: false, reason: "no-anchor" };
  return { ok: true, code: addImport(withTag) };
}

/** Undo addSnow exactly. */
export function removeSnow(code: string): EditResult {
  if (!hasSnow(code)) return { ok: false, reason: "absent" };
  let out = code;
  if (out.includes(`\n${IMPORT_LINE}`)) out = out.replace(`\n${IMPORT_LINE}`, "");
  else out = out.replace(`${IMPORT_LINE}\n`, "");
  if (WRAPPED_RE.test(out)) out = out.replace(WRAPPED_RE, "$1");
  else if (TAG_LINE_RE.test(out)) out = out.replace(TAG_LINE_RE, "");
  else out = out.replace(TAG, "");
  return { ok: true, code: out };
}
