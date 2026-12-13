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

/** The buffer of a WideView, and where the game screen stands in it. */
export interface ViewLayout {
  width: number;
  height: number;
  /** Whole enlargement of the game screen. */
  factor: number;
  x: number;
  y: number;
}

/** The whole screen at its own resolution, its sides widened to a page's frame. */
export function frameLayout(width: number, height: number): ViewLayout {
  const side = sideWidth(width, height);
  return { width: SCREEN_WIDTH + 2 * side, height: SCREEN_HEIGHT, factor: 1, x: side, y: 0 };
}

/**
 * Above this scale a fractional one is reached from the factor below it: the next one up would
 * make the buffer larger than a 4K screen, to sharpen edges already under a quarter of a pixel.
 */
const MAX_ROUNDED_UP = 4;

/**
 * The largest game screen that fits a display of `width` × `height` device pixels, whole scale
 * or not. The buffer enlarges it by a whole factor, and the browser brings that to the display:
 * one to one when the scale is whole, smoothly otherwise.
 */
export function displayLayout(width: number, height: number): ViewLayout {
  const scale = Math.min(width / SCREEN_WIDTH, height / SCREEN_HEIGHT);
  if (!(scale > 0)) return frameLayout(0, 0);
  const factor = Math.max(1, scale < MAX_ROUNDED_UP ? Math.ceil(scale) : Math.floor(scale));
  const bufferWidth = Math.round((width * factor) / scale);
  const bufferHeight = Math.round((height * factor) / scale);
  return {
    width: bufferWidth,
    height: bufferHeight,
    factor,
    x: Math.floor((bufferWidth - SCREEN_WIDTH * factor) / 2),
    y: Math.floor((bufferHeight - SCREEN_HEIGHT * factor) / 2),
  };
}

/** The canvas in device pixels; Safari only knows its size in CSS pixels. */
function deviceSize(entry: ResizeObserverEntry): { width: number; height: number } {
  const box = entry.devicePixelContentBoxSize?.[0];
  if (box) return { width: box.inlineSize, height: box.blockSize };
  const { width, height } = entry.contentRect;
  return {
    width: Math.round(width * devicePixelRatio),
    height: Math.round(height * devicePixelRatio),
  };
}

/**
 * A page's canvas showing the game screen widened to its own proportions: the screen in the
 * middle, copies of its side decor around it, so worlds and fades always match.
 */
export class WideView {
  private layout = frameLayout(0, 0);
  private last: { screen: CanvasImageSource; decor: boolean } | null = null;
  private readonly out: CanvasRenderingContext2D;

  /**
   * "frame": a picture in the page, drawn at the game's own resolution.
   * "display": the canvas covers the display, and shows the game as large as it fits.
   */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    signal: AbortSignal,
    mode: "frame" | "display",
  ) {
    const out = canvas.getContext("2d", { alpha: false });
    if (!out) throw new Error("2D context unavailable");
    this.out = out;
    if (mode === "frame") this.fit(frameLayout(canvas.clientWidth, canvas.clientHeight));
    const resize = new ResizeObserver(([entry]) => {
      if (mode === "frame") {
        this.fit(frameLayout(canvas.clientWidth, canvas.clientHeight));
      } else {
        const { width, height } = deviceSize(entry!);
        this.fit(displayLayout(width, height));
      }
    });
    try {
      resize.observe(canvas, {
        box: mode === "display" ? "device-pixel-content-box" : "content-box",
      });
    } catch {
      resize.observe(canvas);
    }
    signal.addEventListener("abort", () => resize.disconnect());
  }

  /** False while the page hides it (no layout box): nothing to draw. */
  get shown(): boolean {
    return this.canvas.clientHeight > 0;
  }

  private fit(layout: ViewLayout): void {
    this.layout = layout;
    this.canvas.width = layout.width;
    this.canvas.height = layout.height;
    this.out.imageSmoothingEnabled = false;
    // Resizing cleared the canvas after this frame's draw: without this, it would show black.
    if (this.last) this.present(this.last.screen, this.last.decor);
  }

  /** Draws `screen` between copies of its side decor, or between black sides without `decor`. */
  present(screen: CanvasImageSource, decor = true): void {
    this.last = { screen, decor };
    const { out } = this;
    const { width, factor, x, y } = this.layout;
    // Counted on the right, never the narrower one, in game pixels: the copies may overrun.
    const side = Math.ceil((width - x) / factor) - SCREEN_WIDTH;
    // Back to game pixels, from the left end of the widened screen.
    out.setTransform(factor, 0, 0, factor, x - side * factor, y);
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
