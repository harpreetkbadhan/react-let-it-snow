import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { addSnow, findTag, removeSnow, replaceTag } from "./transform";
import type { EntryKind } from "./transform";
import { DEFAULT_ANSWERS, describeAnswers, toTag } from "./options";
import type { Answers } from "./options";
import { askAll, parseYesNo } from "./prompt";
import type { Ask } from "./prompt";

export const PACKAGE = "react-let-it-snow";

export interface Entry {
  kind: EntryKind;
  file: string;
  /** true when pages/_app doesn't exist yet and will be created. */
  create: boolean;
}

export interface Installer {
  cmd: string;
  args: string[];
}

export interface CliIO {
  install: (installer: Installer) => boolean;
  log: (message: string) => void;
  /** Asks a question in the terminal. Without it (CI, --yes) every option keeps its default. */
  ask?: Ask;
}

const EXTS = ["tsx", "jsx", "js", "ts"] as const;

function firstExisting(paths: string[]): string | null {
  return paths.find((p) => existsSync(p)) ?? null;
}

/** Find the root layout (App Router) or _app (Pages Router) to edit. */
export function findEntry(root: string): Entry | null {
  for (const base of ["app", "src/app"]) {
    const file = firstExisting(EXTS.map((e) => join(root, base, `layout.${e}`)));
    if (file) return { kind: "app", file, create: false };
  }
  for (const base of ["pages", "src/pages"]) {
    if (!existsSync(join(root, base))) continue;
    const file = firstExisting(EXTS.map((e) => join(root, base, `_app.${e}`)));
    if (file) return { kind: "pages", file, create: false };
    const ext = existsSync(join(root, "tsconfig.json")) ? "tsx" : "jsx";
    return { kind: "pages", file: join(root, base, `_app.${ext}`), create: true };
  }
  return null;
}

/** Use whichever package manager the project already uses. */
export function pickInstaller(root: string): Installer {
  const has = (f: string) => existsSync(join(root, f));
  if (has("pnpm-lock.yaml")) return { cmd: "pnpm", args: ["add", PACKAGE] };
  if (has("yarn.lock")) return { cmd: "yarn", args: ["add", PACKAGE] };
  if (has("bun.lockb") || has("bun.lock")) return { cmd: "bun", args: ["add", PACKAGE] };
  return { cmd: "npm", args: ["install", PACKAGE] };
}

function isInstalled(root: string): boolean {
  try {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as Record<string, Record<string, string> | undefined>;
    return Boolean(pkg.dependencies?.[PACKAGE] ?? pkg.devDependencies?.[PACKAGE]);
  } catch {
    return false;
  }
}

function appTemplate(file: string): string {
  if (file.endsWith(".tsx")) {
    return `import type { AppProps } from "next/app";\n\nexport default function App({ Component, pageProps }: AppProps) {\n  return <Component {...pageProps} />;\n}\n`;
  }
  return `export default function App({ Component, pageProps }) {\n  return <Component {...pageProps} />;\n}\n`;
}

const MANUAL_HELP = `Add it by hand instead:
  1. ${"npm install " + PACKAGE}
  2. In app/layout.tsx (or pages/_app.tsx):
       import { LetItSnow } from "${PACKAGE}";
     and put <LetItSnow /> inside <body> (or next to <Component {...pageProps} />).`;

export interface InitOptions {
  install?: boolean;
}

/** The summary printed last: the choices in words and the exact code that went in. */
function summary(file: string, answers: Answers): string {
  const lines = describeAnswers(answers).map((l) => `   ${l}`).join("\n");
  return `\nYour snow (${file}):\n${lines}\n\n   ${toTag(answers)}\n\n   Change it later: run npx ${PACKAGE} init again, or edit the tag. Undo: npx ${PACKAGE} remove`;
}

async function chooseOptions(io: CliIO): Promise<Answers> {
  if (!io.ask) return { ...DEFAULT_ANSWERS };
  io.log("A few questions (press Enter to keep the default):\n");
  return askAll(io.ask, io.log);
}

/** Already set up: offer to change the options of the existing tag. */
async function reconfigure(file: string, source: string, io: CliIO): Promise<number> {
  const current = findTag(source);
  // Set up by hand (e.g. <Snowfall>, or <LetItSnow> with children): leave it alone.
  const question = `❄️  Snow is already set up in ${file}:\n   ${current}\nChange its options? Your answers replace this tag. [y/N] › `;
  const change = io.ask && current ? parseYesNo(await io.ask(question), false) : false;
  if (!change) {
    io.log(`❄️  Snow is already set up in ${file}.`);
    return 0;
  }
  const answers = await chooseOptions(io);
  const result = replaceTag(source, toTag(answers));
  if (!result.ok) {
    io.log(`Couldn't find the <LetItSnow … /> tag in ${file}. Edit it by hand.`);
    return 1;
  }
  writeFileSync(file, result.code);
  io.log(`❄️  Updated the snow options.${summary(file, answers)}`);
  return 0;
}

export async function runInit(root: string, io: CliIO, opts: InitOptions = {}): Promise<number> {
  const entry = findEntry(root);
  if (!entry) {
    io.log(`Couldn't find a Next.js app here (no app/layout or pages/ folder).\nRun this in your project's root folder.\n\n${MANUAL_HELP}`);
    return 1;
  }
  const source = entry.create ? appTemplate(entry.file) : readFileSync(entry.file, "utf8");
  const probe = addSnow(source, entry.kind);
  if (!probe.ok && probe.reason === "no-anchor") {
    io.log(`Couldn't find where to put the snow in ${entry.file}.\n\n${MANUAL_HELP}`);
    return 1;
  }
  if (!probe.ok) return reconfigure(entry.file, source, io);
  const answers = await chooseOptions(io);
  if (opts.install !== false && !isInstalled(root)) {
    const installer = pickInstaller(root);
    io.log(`Installing ${PACKAGE} with ${installer.cmd}…`);
    if (!io.install(installer)) {
      io.log(`Install failed. Nothing was changed. Try: ${installer.cmd} ${installer.args.join(" ")}`);
      return 1;
    }
  }
  const result = addSnow(source, entry.kind, toTag(answers));
  if (!result.ok) return 1;
  writeFileSync(entry.file, result.code);
  io.log(`❄️  Added the snow to ${entry.file}${entry.create ? " (new file)" : ""}. Start your dev server to see it.${summary(entry.file, answers)}`);
  return 0;
}

export function runRemove(root: string, io: CliIO): number {
  const entry = findEntry(root);
  if (!entry || entry.create) {
    io.log("Nothing to remove: no layout or _app file with the snow.");
    return 0;
  }
  const result = removeSnow(readFileSync(entry.file, "utf8"));
  if (!result.ok) {
    io.log(`No snow found in ${entry.file}.`);
    return 0;
  }
  writeFileSync(entry.file, result.code);
  io.log(`Removed the snow from ${entry.file}. To uninstall the package too: npm uninstall ${PACKAGE}`);
  return 0;
}
