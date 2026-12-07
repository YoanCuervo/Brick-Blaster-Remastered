import { PADDLE_X_MIN, PLAY_RIGHT } from "../game/paddle";
import { SCREEN_HEIGHT } from "./screen";
import { WALL_H, WALL_LEFT, WALL_RIGHT, WALL_TILES, WALL_W, drawSprite } from "./atlas";

/** Wall tiles drawn instead of the sheet's, as the website's own art (data/images.ts). */
export interface Walls {
  left: CanvasImageSource;
  right: CanvasImageSource;
  /** Opacity of a black veil over the play area of the background (freeArtDim). */
  dim: number;
}

/** Background with the side walls on it, as loaded by 0x407430 and 0x40575F. */
export function drawPlayfield(
  ctx: CanvasRenderingContext2D,
  background: CanvasImageSource,
  sheet: CanvasImageSource,
  walls?: Walls,
): void {
  ctx.drawImage(background, 0, 0);
  if (walls?.dim) {
    ctx.fillStyle = `rgba(0, 0, 0, ${walls.dim})`;
    ctx.fillRect(PADDLE_X_MIN, 0, PLAY_RIGHT - PADDLE_X_MIN, SCREEN_HEIGHT);
  }
  for (let i = 0; i < WALL_TILES; i++) {
    if (walls) {
      ctx.drawImage(walls.left, PADDLE_X_MIN - WALL_W, i * WALL_H);
      ctx.drawImage(walls.right, PLAY_RIGHT, i * WALL_H);
    } else {
      drawSprite(ctx, sheet, WALL_LEFT, PADDLE_X_MIN - WALL_W, i * WALL_H);
      drawSprite(ctx, sheet, WALL_RIGHT, PLAY_RIGHT, i * WALL_H);
    }
  }
}
