import { describe, expect, it } from "vitest";
import { type StopReason, leaveTarget } from "./leave";

const REASONS: StopReason[] = ["seedRefused", "left", "finished"];

describe("leaveTarget", () => {
  it("goes back to the menu by default, as the standalone build and the .exe do", () => {
    for (const reason of REASONS) {
      expect(leaveTarget({ menu: true, started: true }, reason).kind).toBe("menu");
      expect(leaveTarget({ menu: true, started: false }, reason).kind).toBe("menu");
    }
  });

  it("hands the screen to the page when the menu is off and the page started the game", () => {
    for (const reason of REASONS) {
      expect(leaveTarget({ menu: false, started: true }, reason)).toMatchObject({
        kind: "host",
        reason,
      });
    }
  });

  it("keeps the menu without a start, the only way into a game then", () => {
    expect(leaveTarget({ menu: false, started: false }, "left").kind).toBe("menu");
  });

  it("waits for the fire release after Esc and the last scores, not after a refused seed", () => {
    for (const menu of [true, false]) {
      const setup = { menu, started: true };
      expect(leaveTarget(setup, "left").waitRelease).toBe(true);
      expect(leaveTarget(setup, "finished").waitRelease).toBe(true);
      expect(leaveTarget(setup, "seedRefused").waitRelease).toBe(false);
    }
  });
});
