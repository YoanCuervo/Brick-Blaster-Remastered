import { describe, expect, it } from "vitest";
import { RIGHT_DECOR_X, SIDE_DECOR_W, sidePieces, sideWidth } from "./demoSides";

describe("demo sides", () => {
  it("covers the 70 px left of each wall", () => {
    expect(SIDE_DECOR_W).toBe(70);
    expect(RIGHT_DECOR_X).toBe(570);
  });

  it("widens the screen to the frame's proportions", () => {
    expect(sideWidth(640, 480)).toBe(0);
    expect(sideWidth(600, 480)).toBe(0);
    expect(sideWidth(660, 410)).toBe(67);
    expect(sideWidth(0, 0)).toBe(0);
  });

  it("adds nothing without sides", () => {
    expect(sidePieces(0)).toEqual([]);
  });

  it("mirrors each copy against its neighbour, outward from the screen", () => {
    expect(sidePieces(150)).toEqual([
      { sx: 0, x: 80, flipped: true },
      { sx: 570, x: 790, flipped: true },
      { sx: 0, x: 10, flipped: false },
      { sx: 570, x: 860, flipped: false },
      { sx: 0, x: -60, flipped: true },
      { sx: 570, x: 930, flipped: true },
    ]);
  });
});
