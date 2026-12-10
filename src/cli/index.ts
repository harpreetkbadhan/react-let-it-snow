import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { PACKAGE, runInit, runRemove } from "./project";
import type { CliIO } from "./project";

const HELP = `${PACKAGE} — add Christmas snow to your Next.js site

Usage (run in your project's root folder):
  npx ${PACKAGE} init       Install the package and add <LetItSnow /> to your layout
  npx ${PACKAGE} remove     Take it out again

Options:
  --yes, -y                 Don't ask questions; use the defaults
  --no-install              Only edit the layout; don't install the package
`;

const io: CliIO = {
  install: ({ cmd, args }) => {
    const res = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
    return res.status === 0;
  },
  log: (message) => process.stdout.write(`${message}\n`),
};

async function init(rest: string[]): Promise<number> {
  const skipQuestions = rest.includes("--yes") || rest.includes("-y") || !process.stdin.isTTY;
  const rl = skipQuestions ? null : createInterface({ input: process.stdin, output: process.stdout });
  try {
    return await runInit(process.cwd(), { ...io, ask: rl ? (q) => rl.question(q) : undefined }, { install: !rest.includes("--no-install") });
  } finally {
    rl?.close();
  }
}

async function main(argv: string[]): Promise<number> {
  const [command = "init", ...rest] = argv;
  if (command === "init") return init(rest);
  if (command === "remove") return runRemove(process.cwd(), io);
  process.stdout.write(HELP);
  return command === "help" || command === "--help" || command === "-h" ? 0 : 1;
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  },
);
