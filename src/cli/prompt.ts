/** Asking the init questions in a terminal: parsing typed answers, retrying bad ones. */
import { DEFAULT_ANSWERS, QUESTIONS } from "./options";
import type { Answers, Choice, Question } from "./options";

/** Gets one typed line for a question (readline in the CLI, a script in tests). */
export type Ask = (question: string) => Promise<string>;

/** Bad answers allowed per question before keeping the default. */
const MAX_TRIES = 3;

const norm = (s: string) => s.trim().toLowerCase().replace(/[\s_]+/g, "-");

function pick(input: string, choices: readonly Choice[]): string | null {
  const n = Number(input);
  if (Number.isInteger(n) && n >= 1 && n <= choices.length) return choices[n - 1]?.value ?? null;
  const want = norm(input);
  return choices.find((c) => norm(c.value) === want || norm(c.label.replace(/\s*\(.*\)$/, "")) === want)?.value ?? null;
}

/** Enter keeps the default; a number, value or label picks one; anything else: null (ask again). */
export function parseChoice(input: string, choices: readonly Choice[], def: string): string | null {
  return input.trim() === "" ? def : pick(input.trim(), choices);
}

export function parseYesNo(input: string, def: boolean): boolean | null {
  const v = input.trim().toLowerCase();
  if (v === "") return def;
  if (v === "y" || v === "yes") return true;
  if (v === "n" || v === "no") return false;
  return null;
}

export function parseNumber(input: string, min: number, max: number, def: number): number | null {
  const v = input.trim();
  if (v === "") return def;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

/** Comma-separated numbers or names, kept in list order; "all" / "none". */
export function parseMulti(input: string, choices: readonly Choice[], def: readonly string[]): string[] | null {
  const v = input.trim().toLowerCase();
  if (v === "") return [...def];
  if (v === "all") return choices.map((c) => c.value);
  if (v === "none") return [];
  const picked = v.split(",").map((part) => pick(part.trim(), choices));
  if (picked.some((p) => p === null)) return null;
  return choices.map((c) => c.value).filter((value) => picked.includes(value));
}

function defaultText(q: Question): string {
  const d = DEFAULT_ANSWERS[q.key];
  if (q.kind === "yesno") return d ? "Y/n" : "y/N";
  if (q.kind === "multi") return "Enter = all";
  if (q.kind === "choice") return `Enter = ${q.choices.findIndex((c) => c.value === d) + 1}`;
  return `Enter = ${String(d)}`;
}

function promptText(q: Question): string {
  const list = q.kind === "choice" || q.kind === "multi"
    ? `\n${q.choices.map((c, i) => `  ${i + 1}) ${c.label}`).join("\n")}\n` + (q.kind === "multi" ? "  (numbers separated by commas, or all / none)\n" : "")
    : " ";
  return `${q.text}${list}[${defaultText(q)}] › `;
}

function hint(q: Question): string {
  if (q.kind === "yesno") return "Please answer y or n.";
  if (q.kind === "number") return `Please enter a number from ${q.min} to ${q.max}.`;
  return `Please pick from the list (1–${q.choices.length}).`;
}

function parse(q: Question, input: string): unknown {
  const d = DEFAULT_ANSWERS[q.key];
  if (q.kind === "choice") return parseChoice(input, q.choices, d as string);
  if (q.kind === "yesno") return parseYesNo(input, d as boolean);
  if (q.kind === "number") return parseNumber(input, q.min, q.max, d as number);
  return parseMulti(input, q.choices, d as string[]);
}

/** Ask every question in turn; a question that gets three bad answers keeps its default. */
export async function askAll(ask: Ask, log: (message: string) => void): Promise<Answers> {
  let answers: Answers = { ...DEFAULT_ANSWERS, menuItems: [...DEFAULT_ANSWERS.menuItems] };
  for (const q of QUESTIONS) {
    if (q.kind === "multi" && !q.when(answers)) continue;
    let value: unknown = null;
    for (let tries = 0; value === null && tries < MAX_TRIES; tries++) {
      value = parse(q, await ask(promptText(q)));
      if (value === null) log(hint(q));
    }
    answers = { ...answers, [q.key]: value ?? DEFAULT_ANSWERS[q.key] };
  }
  return answers;
}
