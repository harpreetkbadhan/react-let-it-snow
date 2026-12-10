import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { addSnow, removeSnow, replaceTag } from "../src/cli/transform";
import { findEntry, pickInstaller, runInit, runRemove } from "../src/cli/project";

const APP_LAYOUT = `import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
`;

const PAGES_APP = `import type { AppProps } from "next/app";
import "../styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
`;

describe("addSnow (App Router layout)", () => {
  it("adds the import after the last import and the component inside <body>", () => {
    const res = addSnow(APP_LAYOUT, "app");
    expect(res.ok).toBe(true);
    const out = res.ok ? res.code : "";
    expect(out).toContain('import { LetItSnow } from "react-let-it-snow";');
    expect(out.indexOf("LetItSnow } from")).toBeGreaterThan(out.indexOf('import "./globals.css"'));
    expect(out).toMatch(/<body className=\{inter\.className\}>\n\s+<LetItSnow \/>/);
  });

  it("handles multi-line imports and no imports", () => {
    const multi = `import {\n  a,\n  b,\n} from "x";\nexport default function L({ children }) {\n  return <html><body>{children}</body></html>;\n}\n`;
    const out = addSnow(multi, "app");
    expect(out.ok && out.code.indexOf("LetItSnow } from")).toBeGreaterThan(multi.indexOf('from "x"'));
    const none = addSnow(`export default function L({ children }) {\n  return <html><body>{children}</body></html>;\n}\n`, "app");
    expect(none.ok && none.code.startsWith('import { LetItSnow }')).toBe(true);
  });

  it("keeps an inline <body> inline, and removal restores it", () => {
    const src = `export default function L({ children }) {\n  return <html><body className="x">{children}</body></html>;\n}\n`;
    const res = addSnow(src, "app");
    expect(res.ok && res.code).toContain('<body className="x"><LetItSnow />{children}</body>');
    expect(res.ok ? removeSnow(res.code) : res).toEqual({ ok: true, code: src });
  });

  it("keeps a leading directive first", () => {
    const res = addSnow(`"use client";\nexport default function L({ children }) {\n  return <html><body>{children}</body></html>;\n}\n`, "app");
    expect(res.ok && res.code.startsWith('"use client";\nimport { LetItSnow }')).toBe(true);
  });

  it("is a no-op when already added", () => {
    const once = addSnow(APP_LAYOUT, "app");
    const twice = once.ok ? addSnow(once.code, "app") : once;
    expect(twice).toEqual({ ok: false, reason: "already" });
  });

  it("adds the snow even if the package is only mentioned in a comment or a string", () => {
    const mentioned = APP_LAYOUT.replace(
      'import "./globals.css";',
      'import "./globals.css";\n// TODO: try react-let-it-snow\nconst note = "uses react-let-it-snow";',
    );
    const res = addSnow(mentioned, "app");
    expect(res.ok && res.code.includes("<LetItSnow />")).toBe(true);
    expect(removeSnow(mentioned)).toEqual({ ok: false, reason: "absent" });
  });

  it("never eats past a hand-written open/close <LetItSnow></LetItSnow>", () => {
    const code = `import { LetItSnow } from "react-let-it-snow";\n<body><LetItSnow></LetItSnow><Footer /></body>`;
    expect(replaceTag(code, '<LetItSnow theme="gold" />')).toEqual({ ok: false, reason: "absent" });
    const removed = removeSnow(code);
    expect(removed.ok && removed.code.includes("<Footer />")).toBe(true);
  });

  it("fails clearly when there is no <body>", () => {
    expect(addSnow(`export default function L({ children }) { return <Shell>{children}</Shell>; }`, "app")).toEqual({
      ok: false,
      reason: "no-anchor",
    });
  });
});

describe("addSnow (Pages Router _app)", () => {
  it("wraps <Component {...pageProps} /> in a fragment with the snow", () => {
    const res = addSnow(PAGES_APP, "pages");
    const out = res.ok ? res.code : "";
    expect(out).toContain("<LetItSnow />");
    expect(out).toContain("<Component {...pageProps} />");
    expect(out).toMatch(/<>\s*<LetItSnow \/>\s*<Component \{\.\.\.pageProps\} \/>\s*<\/>/);
  });

  it("fails when the Component element is not found", () => {
    expect(addSnow(`export default function App() { return null; }`, "pages")).toEqual({ ok: false, reason: "no-anchor" });
  });
});

describe("removeSnow", () => {
  it("restores the original layout and _app", () => {
    for (const [src, kind] of [[APP_LAYOUT, "app"], [PAGES_APP, "pages"]] as const) {
      const added = addSnow(src, kind);
      const removed = added.ok ? removeSnow(added.code) : added;
      expect(removed).toEqual({ ok: true, code: src });
    }
  });

  it("reports when there is nothing to remove", () => {
    expect(removeSnow(APP_LAYOUT)).toEqual({ ok: false, reason: "absent" });
  });
});

describe("project helpers", () => {
  let dir = "";
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "rlis-"));
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "site", dependencies: { next: "16" } }));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("finds the App Router layout first, including under src/", () => {
    mkdirSync(join(dir, "src/app"), { recursive: true });
    writeFileSync(join(dir, "src/app/layout.tsx"), APP_LAYOUT);
    expect(findEntry(dir)).toMatchObject({ kind: "app", file: join(dir, "src/app/layout.tsx") });
  });

  it("finds pages/_app, or plans to create it when missing", () => {
    mkdirSync(join(dir, "pages"));
    writeFileSync(join(dir, "pages/index.jsx"), "export default () => null;");
    expect(findEntry(dir)).toMatchObject({ kind: "pages", create: true, file: join(dir, "pages/_app.jsx") });
    writeFileSync(join(dir, "tsconfig.json"), "{}");
    expect(findEntry(dir)).toMatchObject({ file: join(dir, "pages/_app.tsx") });
    writeFileSync(join(dir, "pages/_app.js"), PAGES_APP);
    expect(findEntry(dir)).toMatchObject({ kind: "pages", create: false, file: join(dir, "pages/_app.js") });
  });

  it("returns null for a folder that isn't a Next.js app", () => {
    expect(findEntry(dir)).toBeNull();
  });

  it("picks the installer from the lockfile", () => {
    expect(pickInstaller(dir)).toEqual({ cmd: "npm", args: ["install", "react-let-it-snow"] });
    writeFileSync(join(dir, "yarn.lock"), "");
    expect(pickInstaller(dir).cmd).toBe("yarn");
    writeFileSync(join(dir, "pnpm-lock.yaml"), "");
    expect(pickInstaller(dir)).toEqual({ cmd: "pnpm", args: ["add", "react-let-it-snow"] });
  });

  it("runInit edits the layout, installs once, and runRemove undoes it", async () => {
    mkdirSync(join(dir, "app"));
    writeFileSync(join(dir, "app/layout.tsx"), APP_LAYOUT);
    const installs: string[] = [];
    const log: string[] = [];
    const io = { install: (c: { cmd: string }) => (installs.push(c.cmd), true), log: (m: string) => log.push(m) };

    expect(await runInit(dir, io)).toBe(0);
    expect(readFileSync(join(dir, "app/layout.tsx"), "utf8")).toContain("<LetItSnow />");
    expect(installs).toEqual(["npm"]);
    expect(await runInit(dir, io)).toBe(0);
    expect(log.join("\n")).toMatch(/already/i);

    expect(runRemove(dir, io)).toBe(0);
    expect(readFileSync(join(dir, "app/layout.tsx"), "utf8")).toBe(APP_LAYOUT);
  });

  it("runInit asks for options, writes them, and shows a summary last", async () => {
    mkdirSync(join(dir, "app"));
    writeFileSync(join(dir, "app/layout.tsx"), APP_LAYOUT);
    const log: string[] = [];
    // theme=gold, then Enter for everything except countdown=y
    const replies: Record<string, string> = { Colour: "gold", Countdown: "y" };
    const ask = async (q: string) => Object.entries(replies).find(([k]) => q.includes(k))?.[1] ?? "";
    expect(await runInit(dir, { install: () => true, log: (m) => log.push(m), ask })).toBe(0);
    const tag = '<LetItSnow theme="gold" countdown />';
    expect(readFileSync(join(dir, "app/layout.tsx"), "utf8")).toContain(tag);
    const last = log[log.length - 1] ?? "";
    expect(last).toMatch(/Your snow/);
    expect(last).toContain("Colour: Gold");
    expect(last).toContain(tag);
  });

  it("runInit on a set-up layout offers to change the options, and remove takes a tag with options out", async () => {
    mkdirSync(join(dir, "app"));
    writeFileSync(join(dir, "app/layout.tsx"), APP_LAYOUT);
    const io = { install: () => true, log: () => {} };
    await runInit(dir, io);
    const change = async (q: string) => (/Change/.test(q) ? "y" : /Colour/.test(q) ? "icy" : "");
    expect(await runInit(dir, { ...io, ask: change })).toBe(0);
    const edited = readFileSync(join(dir, "app/layout.tsx"), "utf8");
    expect(edited).toContain('<LetItSnow theme="icy" />');
    expect(edited.match(/<LetItSnow/g)).toHaveLength(1);
    const keep = async (q: string) => (/Change/.test(q) ? "n" : "gold");
    await runInit(dir, { ...io, ask: keep });
    expect(readFileSync(join(dir, "app/layout.tsx"), "utf8")).toBe(edited);
    expect(await runRemove(dir, io)).toBe(0);
    expect(readFileSync(join(dir, "app/layout.tsx"), "utf8")).toBe(APP_LAYOUT);
  });

  it("runInit on a layout with the package but no <LetItSnow /> tag doesn't ask, and shows the current tag before changing", async () => {
    mkdirSync(join(dir, "app"));
    const custom = APP_LAYOUT.replace('import "./globals.css";', 'import "./globals.css";\nimport { Snowfall } from "react-let-it-snow";');
    writeFileSync(join(dir, "app/layout.tsx"), custom);
    const asked: string[] = [];
    const log: string[] = [];
    const ask = async (q: string) => (asked.push(q), "y");
    expect(await runInit(dir, { install: () => true, log: (m) => log.push(m), ask })).toBe(0);
    expect(asked).toEqual([]);
    expect(log.join("\n")).toMatch(/already/i);
    writeFileSync(join(dir, "app/layout.tsx"), APP_LAYOUT.replace("{children}", '<LetItSnow zIndex={5} />{children}').replace('import "./globals.css";', 'import "./globals.css";\nimport { LetItSnow } from "react-let-it-snow";'));
    await runInit(dir, { install: () => true, log: () => {}, ask });
    expect(asked[0]).toContain("<LetItSnow zIndex={5} />");
    expect(asked[0]).toMatch(/replace this tag/i);
  });

  it("runInit creates pages/_app when missing", async () => {
    mkdirSync(join(dir, "pages"));
    writeFileSync(join(dir, "pages/index.tsx"), "export default () => null;");
    const io = { install: () => true, log: () => {} };
    expect(await runInit(dir, io)).toBe(0);
    expect(existsSync(join(dir, "pages/_app.jsx"))).toBe(true);
    expect(readFileSync(join(dir, "pages/_app.jsx"), "utf8")).toContain("<LetItSnow />");
  });

  it("runInit fails with help text outside a Next.js app or when install fails", async () => {
    const log: string[] = [];
    expect(await runInit(dir, { install: () => true, log: (m) => log.push(m) })).toBe(1);
    expect(log.join("\n")).toMatch(/app\/layout/);
    mkdirSync(join(dir, "app"));
    writeFileSync(join(dir, "app/layout.tsx"), APP_LAYOUT);
    expect(await runInit(dir, { install: () => false, log: () => {} })).toBe(1);
    expect(readFileSync(join(dir, "app/layout.tsx"), "utf8")).toBe(APP_LAYOUT);
  });
});
