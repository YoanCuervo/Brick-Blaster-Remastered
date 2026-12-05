import { describe, expect, it } from "vitest";
import { PADDLE_X_MIN, PLAY_RIGHT } from "../game/paddle";
import { drawPlayfield, type Walls } from "./playfield";

/** Records the calls drawPlayfield makes, with the fill style of each rectangle. */
function recorder() {
  const calls: string[] = [];
  const ctx = {
    fillStyle: "",
    drawImage: (image: unknown) => calls.push(`image ${String(image)}`),
    fillRect(x: number, y: number, w: number, h: number) {
      calls.push(`rect ${this.fillStyle} ${x} ${y} ${w} ${h}`);
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

const image = (name: string) => name as unknown as CanvasImageSource;
const walls = (dim: number): Walls => ({ left: image("left"), right: image("right"), dim });

describe("drawPlayfield", () => {
  it("veils the play area of the free art, between the background and the walls", () => {
    const { ctx, calls } = recorder();
    drawPlayfield(ctx, image("background"), image("sheet"), walls(0.35));
    expect(calls[0]).toBe("image background");
    expect(calls[1]).toBe(
      `rect rgba(0, 0, 0, 0.35) ${PADDLE_X_MIN} 0 ${PLAY_RIGHT - PADDLE_X_MIN} 480`,
    );
    expect(calls.slice(2).every((call) => call === "image left" || call === "image right")).toBe(
      true,
    );
  });

  it("draws the background as it is without a veil, and for the pack", () => {
    for (const w of [walls(0), undefined]) {
      const { ctx, calls } = recorder();
      drawPlayfield(ctx, image("background"), image("sheet"), w);
      expect(calls[0]).toBe("image background");
      expect(calls.some((call) => call.startsWith("rect"))).toBe(false);
    }
  });
});
