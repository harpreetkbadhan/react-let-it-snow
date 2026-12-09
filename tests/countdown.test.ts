import { describe, expect, it } from "vitest";
import { countdownText, daysUntilChristmas } from "../src/react/christmasDate";

const d = (y: number, m: number, day: number, h = 12) => new Date(y, m - 1, day, h);

describe("daysUntilChristmas", () => {
  it("counts whole local calendar days to 25 December", () => {
    expect(daysUntilChristmas(d(2026, 12, 1))).toBe(24);
    expect(daysUntilChristmas(d(2026, 12, 9))).toBe(16);
    expect(daysUntilChristmas(d(2026, 12, 9, 0))).toBe(16);
    expect(daysUntilChristmas(d(2026, 12, 9, 23))).toBe(16);
    expect(daysUntilChristmas(d(2026, 12, 23))).toBe(2);
    expect(daysUntilChristmas(d(2026, 11, 1))).toBe(54);
  });

  it("is unaffected by daylight-saving changes", () => {
    expect(daysUntilChristmas(d(2026, 3, 8))).toBe(292);
  });

  it("rolls over to next year after Christmas", () => {
    expect(daysUntilChristmas(d(2026, 12, 27))).toBe(363);
    expect(daysUntilChristmas(d(2026, 12, 31))).toBe(359);
  });
});

describe("countdownText", () => {
  it("shows days left, replacing {n}", () => {
    expect(countdownText(d(2026, 12, 9))).toEqual({ mode: "countdown", text: "🎄 16 days to Christmas" });
    expect(countdownText(d(2026, 12, 23)).text).toBe("🎄 2 days to Christmas");
    expect(countdownText(d(2026, 12, 22), { days: "{n} left" }).text).toBe("3 left");
  });

  it("greets on 24–26 December and accepts custom texts", () => {
    for (const day of [24, 25, 26]) expect(countdownText(d(2026, 12, day)).mode).toBe("greeting");
    expect(countdownText(d(2026, 12, 25), { greeting: "Frohe Weihnachten!" }).text).toBe("Frohe Weihnachten!");
    expect(countdownText(d(2026, 12, 27)).mode).toBe("countdown");
  });
});
