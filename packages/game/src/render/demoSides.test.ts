import { describe, expect, it } from "vitest";
import {
  RIGHT_DECOR_X,
  SIDE_DECOR_W,
  displayLayout,
  frameLayout,
  sidePieces,
  sideWidth,
} from "./demoSides";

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

describe("page frame layout", () => {
  it("keeps the game's own resolution", () => {
    expect(frameLayout(660, 410)).toEqual({ width: 774, height: 480, factor: 1, x: 67, y: 0 });
    expect(frameLayout(0, 0)).toEqual({ width: 640, height: 480, factor: 1, x: 0, y: 0 });
  });
});

describe("fullscreen layout", () => {
  it.each([
    [2560, 1440, 3, 320, 0],
    [1280, 1024, 2, 0, 32],
    [3440, 1440, 3, 760, 0],
    [1367, 960, 2, 43, 0],
    [5120, 2880, 6, 640, 0],
  ])("draws %i × %i pixel for pixel, at x%i", (width, height, factor, x, y) => {
    expect(displayLayout(width, height)).toEqual({ width, height, factor, x, y });
  });

  it.each([
    [1920, 1080, 3, 2560, 1440],
    [1920, 1200, 3, 2304, 1440],
    [1366, 768, 2, 1708, 960],
    [3024, 1890, 4, 3072, 1920],
    [1080, 1920, 2, 1280, 2276],
  ])("enlarges %i × %i to the whole factor above, x%i", (width, height, factor, bw, bh) => {
    expect(displayLayout(width, height)).toMatchObject({ factor, width: bw, height: bh });
  });

  it.each([
    [3840, 2160, 4, 3413, 1920],
    [3024, 1964, 4, 2956, 1920],
  ])("stays under the size of a %i × %i display, at x%i", (width, height, factor, bw, bh) => {
    expect(displayLayout(width, height)).toMatchObject({ factor, width: bw, height: bh });
  });

  it("shows the whole screen on a display smaller than the game", () => {
    expect(displayLayout(320, 240)).toEqual({ width: 640, height: 480, factor: 1, x: 0, y: 0 });
  });

  it("has a buffer to draw on while the canvas has no size", () => {
    expect(displayLayout(0, 0)).toEqual({ width: 640, height: 480, factor: 1, x: 0, y: 0 });
  });
});
