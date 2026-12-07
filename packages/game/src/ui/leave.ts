/** Why a game started by the page gave the screen back to it. */
export type StopReason = "seedRefused" | "left" | "finished";

export type LeaveTarget =
  | { kind: "menu"; waitRelease: boolean }
  | { kind: "host"; reason: StopReason; waitRelease: boolean };

/**
 * Where the engine goes once a game is over for good: its own menu, or, on a website that
 * started the game itself and hides the menu, a black screen the page takes over.
 * Esc and the last scores wait for the release of the fire that left them, as their way back
 * to the menu always did; a refused seed comes with nothing held.
 */
export function leaveTarget(
  setup: { menu: boolean; started: boolean },
  reason: StopReason,
): LeaveTarget {
  const waitRelease = reason !== "seedRefused";
  // Without a start the page has nothing to offer: the menu is the only way into a game.
  if (setup.menu || !setup.started) return { kind: "menu", waitRelease };
  return { kind: "host", reason, waitRelease };
}
