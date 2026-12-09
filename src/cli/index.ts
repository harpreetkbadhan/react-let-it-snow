import { spawnSync } from "node:child_process";
import { PACKAGE, runInit, runRemove } from "./project";
import type { CliIO } from "./project";

const HELP = `${PACKAGE} — add Christmas snow to your Next.js site

Usage (run in your project's root folder):
  npx ${PACKAGE} init       Install the package and add <LetItSnow /> to your layout
  npx ${PACKAGE} remove     Take it out again

Options:
  --no-install              Only edit the layout; don't install the package
`;

const io: CliIO = {
  install: ({ cmd, args }) => {
    const res = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
    return res.status === 0;
  },
  log: (message) => process.stdout.write(`${message}\n`),
};

function main(argv: string[]): number {
  const [command = "init", ...rest] = argv;
  const root = process.cwd();
  if (command === "init") return runInit(root, io, { install: !rest.includes("--no-install") });
  if (command === "remove") return runRemove(root, io);
  process.stdout.write(HELP);
  return command === "help" || command === "--help" || command === "-h" ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
