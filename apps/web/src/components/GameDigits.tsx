import type { WorldId } from "@brick-blaster/contracts";
import { GLYPH_H, GLYPH_W, layoutText } from "@brick-blaster/game/font";
import arcadeFont from "@brick-blaster/game/fonts/arcade.png";
import limbesFont from "@brick-blaster/game/fonts/limbes.png";
import spaceFont from "@brick-blaster/game/fonts/space.png";
import "./GameDigits.css";

const FONTS: Record<WorldId, string> = {
  espace: spaceFont,
  arcade: arcadeFont,
  limbes: limbesFont,
};

/**
 * A number in the in-game font of the website, coloured like `world`, at 1:1 so it stays sharp.
 * Written as the game writes it, without thousands separator: in this font a space is a whole
 * glyph wide. Screen readers get `label`.
 */
export function GameDigits({
  value,
  world,
  label,
}: {
  value: number;
  world: WorldId;
  label: string;
}) {
  return (
    <span className="game-digits" role="img" aria-label={label}>
      {layoutText(String(value), 0, 0).map((glyph, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{
            width: GLYPH_W,
            height: GLYPH_H,
            backgroundImage: `url(${FONTS[world]})`,
            backgroundPosition: `-${glyph.sx}px -${glyph.sy}px`,
          }}
        />
      ))}
    </span>
  );
}
