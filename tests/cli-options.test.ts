import { describe, expect, it } from "vitest";
import { DEFAULT_ANSWERS, QUESTIONS, describeAnswers, toTag } from "../src/cli/options";
import { askAll, parseChoice, parseMulti, parseNumber, parseYesNo } from "../src/cli/prompt";

const THEMES = [{ value: "auto", label: "Auto" }, { value: "icy", label: "Icy" }, { value: "candy-cane", label: "Candy cane" }];

describe("answer parsing", () => {
  it("choice: Enter keeps the default; a number, value or label picks one; anything else asks again", () => {
    expect(parseChoice("", THEMES, "auto")).toBe("auto");
    expect(parseChoice("2", THEMES, "auto")).toBe("icy");
    expect(parseChoice(" candy cane ", THEMES, "auto")).toBe("candy-cane");
    expect(parseChoice("candy-cane", THEMES, "auto")).toBe("candy-cane");
    expect(parseChoice("9", THEMES, "auto")).toBeNull();
    expect(parseChoice("neon", THEMES, "auto")).toBeNull();
  });

  it("yes/no", () => {
    expect(parseYesNo("", true)).toBe(true);
    expect(parseYesNo("n", true)).toBe(false);
    expect(parseYesNo("YES", false)).toBe(true);
    expect(parseYesNo("maybe", false)).toBeNull();
  });

  it("number within its range", () => {
    expect(parseNumber("", 0, 10, 5)).toBe(5);
    expect(parseNumber("7", 0, 10, 5)).toBe(7);
    expect(parseNumber("-3", -5, 5, 0)).toBe(-3);
    expect(parseNumber("11", 0, 10, 5)).toBeNull();
    expect(parseNumber("lots", 0, 10, 5)).toBeNull();
  });

  it("multi: numbers or names, comma separated, kept in list order; all / none", () => {
    expect(parseMulti("", THEMES, ["auto"])).toEqual(["auto"]);
    expect(parseMulti("3, 1", THEMES, [])).toEqual(["auto", "candy-cane"]);
    expect(parseMulti("icy,icy", THEMES, [])).toEqual(["icy"]);
    expect(parseMulti("all", THEMES, [])).toEqual(["auto", "icy", "candy-cane"]);
    expect(parseMulti("none", THEMES, ["auto"])).toEqual([]);
    expect(parseMulti("1, 7", THEMES, [])).toBeNull();
  });
});

describe("the init questions", () => {
  it("ask about everything a site owner can set", () => {
    expect(QUESTIONS.map((q) => q.key)).toEqual([
      "theme", "flakeStyle", "count", "wind", "santa", "countdown", "icicles", "snowman", "digger", "lights",
      "hover", "piles", "ground", "interactive", "controls", "menuItems", "season",
    ]);
  });

  it("defaults make the plain tag", () => {
    expect(toTag(DEFAULT_ANSWERS)).toBe("<LetItSnow />");
  });

  it("asks about the excavator (default no), puts it in the tag and the summary", () => {
    const q = QUESTIONS.find((x) => x.key === "digger");
    expect(q).toMatchObject({ kind: "yesno" });
    expect(q?.text).toMatch(/excavator/i);
    expect(DEFAULT_ANSWERS.digger).toBe(false);
    expect(toTag({ ...DEFAULT_ANSWERS, snowman: true, digger: true })).toBe("<LetItSnow snowman digger />");
    const lines = describeAnswers({ ...DEFAULT_ANSWERS, digger: true });
    expect(lines[lines.indexOf("Snowman: off") + 1]).toBe("Excavator: on");
    expect(describeAnswers(DEFAULT_ANSWERS)).toContain("Excavator: off");
    expect(DEFAULT_ANSWERS.menuItems).toContain("digger");
  });

  it("only changed settings go into the tag, in a readable form", () => {
    const tag = toTag({
      ...DEFAULT_ANSWERS,
      theme: "candy-cane", flakeStyle: "crystal", count: 150, wind: -20, santa: false, countdown: true,
      icicles: true, hover: false, piles: false, ground: false, interactive: false, season: "december",
      menuItems: ["pause", "theme", "countdown"],
    });
    expect(tag).toBe(
      '<LetItSnow theme="candy-cane" flakeStyle="crystal" count={150} wind={-20} santa={false} countdown icicles ' +
        'hoverSelector="" pileSelector="" ground={false} interactive={false} menu={{ actions: ["pause", "theme", "countdown"] }} season="december" />',
    );
  });

  it("a ❄ menu with no items means no controls", () => {
    expect(toTag({ ...DEFAULT_ANSWERS, menuItems: [] })).toBe("<LetItSnow controls={false} />");
    expect(describeAnswers({ ...DEFAULT_ANSWERS, menuItems: [] })).toContain("Controls: none");
  });

  it("menu items only matter with the ❄ menu; the bar and none are their own values", () => {
    expect(toTag({ ...DEFAULT_ANSWERS, controls: "bar", menuItems: ["pause"] })).toBe('<LetItSnow controls="bar" />');
    expect(toTag({ ...DEFAULT_ANSWERS, controls: "none" })).toBe("<LetItSnow controls={false} />");
  });

  it("describes the choices in words for the summary", () => {
    const lines = describeAnswers({ ...DEFAULT_ANSWERS, theme: "gold", count: 200, wind: 15, countdown: true });
    expect(lines).toContain("Colour: Gold");
    expect(lines).toContain("Amount: 200 flakes");
    expect(lines).toContain("Wind: 15 px/s to the right");
    expect(lines).toContain("Countdown: on");
    expect(lines).toContain("Santa's sleigh: on");
    expect(lines).toContain("Controls: ❄ menu with all 14 items");
  });
});

describe("askAll", () => {
  it("asks each question, skips menu items unless the ❄ menu is chosen, and retries bad answers", async () => {
    const asked: string[] = [];
    const logs: string[] = [];
    // theme, flake, count (bad then good), wind, santa, countdown, icicles, snowman, digger, lights, hover, piles, ground, interactive, controls=bar, season
    const replies = ["3", "", "lots", "120", "", "n", "y", "", "", "", "", "", "", "", "", "2", "december"];
    const answers = await askAll(async (q) => {
      asked.push(q);
      return replies.shift() ?? "";
    }, (m) => logs.push(m));
    expect(answers).toMatchObject({ theme: "candy-cane", count: 120, santa: false, countdown: true, controls: "bar", season: "december" });
    expect(asked.some((q) => /menu items/i.test(q))).toBe(false);
    expect(logs.join("\n")).toMatch(/number from 0 to 1200/);
  });

  it("falls back to the default after three bad answers", async () => {
    const answers = await askAll(async (q) => (/Colour/.test(q) ? "neon" : ""), () => {});
    expect(answers.theme).toBe("auto");
  });
});
