import { describe, expect, it } from "vitest";
import { trialRivals } from "./trialRivals";

describe("trialRivals", () => {
  it.each([0, 10, 360, 4_990, 48_250, 999_990])("puts a score of %i second", (score) => {
    const { above, below } = trialRivals(score);
    expect(above.score).toBeGreaterThan(score);
    expect(below).toHaveLength(4);
    for (const row of below) expect(row.score).toBeLessThanOrEqual(score);
  });

  it("keeps the rivals below in order, best first", () => {
    const scores = trialRivals(360).below.map((row) => row.score);
    expect(scores).toEqual([280, 210, 140, 70]);
  });

  it("puts the rival above at least 1000 points ahead, rounded to 50", () => {
    expect(trialRivals(360).above).toEqual({ name: "ALAIN45", score: 1400 });
    expect(trialRivals(48_250).above.score).toBe(72_400);
  });
});
