import { describe, expect, it } from "vitest";
import { fillScale, wholeScale } from "./gameScale";

describe("fullscreen scale", () => {
  it("takes the full height of a wide display", () => {
    expect(fillScale(1920, 1080)).toBe(2.25);
    expect(fillScale(1512, 945)).toBe(1.96875);
    expect(fillScale(3440, 1440)).toBe(3);
  });

  it("takes the full width of a display narrower than 4:3", () => {
    expect(fillScale(1080, 1920)).toBe(1.6875);
    expect(fillScale(1280, 1024)).toBe(2);
  });
});

describe("windowed scale", () => {
  it("stays whole, and never below 1", () => {
    expect(wholeScale(1920, 1080)).toBe(2);
    expect(wholeScale(1512, 945)).toBe(1);
    expect(wholeScale(320, 240)).toBe(1);
  });
});
