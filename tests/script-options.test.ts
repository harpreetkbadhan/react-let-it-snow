import { describe, expect, it } from "vitest";
import { readScriptOptions } from "../src/script/options";

function tag(attrs: Record<string, string>): HTMLScriptElement {
  const s = document.createElement("script");
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(`data-${k}`, v);
  return s;
}

describe("readScriptOptions", () => {
  it("returns no options without a script tag or attributes", () => {
    expect(readScriptOptions(null)).toEqual({});
    expect(readScriptOptions(tag({}))).toEqual({});
  });

  it("parses numbers, booleans, strings and kebab-case names", () => {
    expect(
      readScriptOptions(tag({ count: "30", "max-count": "500", ground: "false", interactive: "true", color: "#fff", season: "december", "flake-style": "crystal" })),
    ).toEqual({ count: 30, maxCount: 500, ground: false, interactive: true, color: "#fff", season: "december", flakeStyle: "crystal" });
  });

  it("parses a known theme and ignores an unknown one", () => {
    expect(readScriptOptions(tag({ theme: "candy-cane" }))).toEqual({ theme: "candy-cane" });
    expect(readScriptOptions(tag({ theme: "auto" }))).toEqual({ theme: "auto" });
    expect(readScriptOptions(tag({ theme: "neon" }))).toEqual({});
  });

  it("parses a hover selector, including empty to turn it off", () => {
    expect(readScriptOptions(tag({ "hover-selector": ".cta" }))).toEqual({ hoverSelector: ".cta" });
    expect(readScriptOptions(tag({ "hover-selector": "" }))).toEqual({ hoverSelector: "" });
  });

  it("parses ranges like '5,10'", () => {
    expect(readScriptOptions(tag({ radius: "1, 3", speed: "20,60" }))).toEqual({ radius: [1, 3], speed: [20, 60] });
  });

  it("controls accepts menu, bar or false; lights and santa accept booleans", () => {
    expect(readScriptOptions(tag({ controls: "bar", lights: "true", santa: "false" }))).toEqual({ controls: "bar", lights: true, santa: false });
    expect(readScriptOptions(tag({ controls: "false" }))).toEqual({ controls: false });
    expect(readScriptOptions(tag({ countdown: "true" }))).toEqual({ countdown: true });
    expect(readScriptOptions(tag({ icicles: "true", snowman: "true" }))).toEqual({ icicles: true, snowman: true });
    expect(readScriptOptions(tag({ digger: "" }))).toEqual({ digger: true });
    expect(readScriptOptions(tag({ digger: "true" }))).toEqual({ digger: true });
    expect(readScriptOptions(tag({ digger: "false" }))).toEqual({ digger: false });
    expect(readScriptOptions(tag({ digger: "maybe" }))).toEqual({});
  });

  it("santa-* attributes become santa options", () => {
    expect(readScriptOptions(tag({ "santa-interval": "20,40", "santa-duration": "6", "santa-first-delay": "1" }))).toEqual({
      santa: { interval: [20, 40], duration: 6, firstDelay: 1 },
    });
  });

  it("ignores unknown attributes and bad values", () => {
    expect(readScriptOptions(tag({ banana: "1", count: "lots", radius: "1", season: "summer" }))).toEqual({});
  });
});
