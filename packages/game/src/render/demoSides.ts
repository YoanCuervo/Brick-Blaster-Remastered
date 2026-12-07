import { PADDLE_X_MIN, PLAY_RIGHT } from "../game/paddle";
import { WALL_W } from "./atlas";
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "./screen";

/**
 * The side decor between each screen edge and its wall, which holds nothing but the background:
 * the HUD starts at x = 0x7a (hud.ts).
 */
export const SIDE_DECOR_W = PADDLE_X_MIN - WALL_W;
/** Where the right side decor starts on the screen. */
export const RIGHT_DECOR_X = PLAY_RIGHT + WALL_W;

/** A copy of one side decor on the widened demo screen. */
export interface SidePiece {
  /** Source x on the game screen. */
  sx: number;
  /** Destination x on the widened screen. */
  x: number;
  /** Mirrored: each copy mirrors its neighbour, so the decor joins without a seam. */
  flipped: boolean;
}

/**
 * Logical pixels added on each side so that a 480 px high screen takes the proportions of a
 * `width` × `height` frame; none for a frame narrower than 4:3.
 */
export function sideWidth(width: number, height: number): number {
  if (width <= 0 || height <= 0) return 0;
  return Math.max(0, Math.ceil(((SCREEN_HEIGHT * width) / height - SCREEN_WIDTH) / 2));
}

/** The copies of the side decors that fill `side` pixels left and right of the game screen. */
export function sidePieces(side: number): SidePiece[] {
  const pieces: SidePiece[] = [];
  const count = Math.ceil(side / SIDE_DECOR_W);
  for (let k = 0; k < count; k++) {
    const flipped = k % 2 === 0;
    pieces.push({ sx: 0, x: side - (k + 1) * SIDE_DECOR_W, flipped });
    pieces.push({ sx: RIGHT_DECOR_X, x: side + SCREEN_WIDTH + k * SIDE_DECOR_W, flipped });
  }
  return pieces;
}

/**
 * A page's canvas showing the game screen widened to its own proportions: the screen in the
 * middle, copies of its side decor around it, so worlds and fades always match.
 */
export class WideView {
  private side = 0;
  private readonly out: CanvasRenderingContext2D;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    signal: AbortSignal,
  ) {
    const out = canvas.getContext("2d", { alpha: false });
    if (!out) throw new Error("2D context unavailable");
    this.out = out;
    this.fit();
    const resize = new ResizeObserver(() => this.fit());
    resize.observe(canvas);
    signal.addEventListener("abort", () => resize.disconnect());
  }

  /** False while the page hides it (no layout box): nothing to draw. */
  get shown(): boolean {
    return this.canvas.clientHeight > 0;
  }

  private fit(): void {
    this.side = sideWidth(this.canvas.clientWidth, this.canvas.clientHeight);
    this.canvas.width = SCREEN_WIDTH + 2 * this.side;
    this.canvas.height = SCREEN_HEIGHT;
    this.out.imageSmoothingEnabled = false;
  }

  /** Draws `screen` between copies of its side decor, or between black sides without `decor`. */
  present(screen: CanvasImageSource, decor = true): void {
    const { out, side } = this;
    out.drawImage(screen, side, 0);
    if (!decor) {
      out.fillStyle = "#000";
      out.fillRect(0, 0, side, SCREEN_HEIGHT);
      out.fillRect(side + SCREEN_WIDTH, 0, side, SCREEN_HEIGHT);
      return;
    }
    for (const p of sidePieces(side)) {
      out.save();
      out.translate(p.flipped ? p.x + SIDE_DECOR_W : p.x, 0);
      if (p.flipped) out.scale(-1, 1);
      out.drawImage(
        screen,
        p.sx,
        0,
        SIDE_DECOR_W,
        SCREEN_HEIGHT,
        0,
        0,
        SIDE_DECOR_W,
        SCREEN_HEIGHT,
      );
      out.restore();
    }
  }
}
