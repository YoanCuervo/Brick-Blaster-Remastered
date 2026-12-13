// The game's logical screen (packages/game/src/render/screen.ts), kept here so the page does
// not load the engine just to lay itself out.
export const SCREEN_WIDTH = 640;
export const SCREEN_HEIGHT = 480;

/** Largest scale at which the game screen fits, whole or not: fullscreen. */
export const fillScale = (width: number, height: number): number =>
  Math.min(width / SCREEN_WIDTH, height / SCREEN_HEIGHT);

/** Largest whole scale that fits, never below 1: the game in its page. */
export const wholeScale = (width: number, height: number): number =>
  Math.max(1, Math.floor(fillScale(width, height)));
