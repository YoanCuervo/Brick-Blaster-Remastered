import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  FREE_ART_BACKGROUNDS,
  FREE_BACKGROUND_COLORS,
  LIMBES_BACKGROUNDS,
  IMAGE_NAMES,
  MENU_FONT,
  FREE_ART_DIM,
  MENU_IMAGES,
  PACK_FONTS,
  WORLDS,
  WORLD_SPRITES,
  backgroundImage,
  fontImage,
  freeArtDim,
  freeArtFont,
  freeArtWalls,
  packImageNames,
  usesVersionedImage,
  worldImage,
} from "./images";
import { BOOT_SLIDES, CREDITS_SLIDES } from "../ui/slideshow";
import { parseBackgroundPalettes } from "./palette";
import { GLYPH_H } from "../render/font";

describe("backgroundImage (0x407430)", () => {
  it("cycles through the 8 backgrounds of the world", () => {
    expect(backgroundImage("space", 1)).toBe("backgrounds/space_1");
    expect(backgroundImage("space", 8)).toBe("backgrounds/space_8");
    expect(backgroundImage("arcade", 9)).toBe("backgrounds/arcade_1");
    expect(backgroundImage("arcade", 50)).toBe("backgrounds/arcade_2");
  });

  it("is always a loaded image", () => {
    for (let level = 1; level <= 50; level++) {
      expect(IMAGE_NAMES).toContain(backgroundImage("space", level));
      expect(IMAGE_NAMES).toContain(backgroundImage("arcade", level));
    }
  });

  it("gives Limbes its own 8 backgrounds, through all its levels", () => {
    expect(backgroundImage("limbes", 1)).toBe("backgrounds/limbes_1");
    expect(backgroundImage("limbes", 8)).toBe("backgrounds/limbes_8");
    expect(backgroundImage("limbes", 50)).toBe("backgrounds/limbes_2");
  });

  it("finds the new backgrounds versioned, and the colours they borrow in the pack", () => {
    for (const name of LIMBES_BACKGROUNDS) {
      expect(existsSync(new URL(`../assets/${name}.png`, import.meta.url)), name).toBe(true);
    }
    expect(IMAGE_NAMES).toContain(FREE_BACKGROUND_COLORS);
  });
});

describe("worldImage", () => {
  it("gives Limbes the loaded sprites of space", () => {
    for (const sprite of WORLD_SPRITES) {
      expect(worldImage("limbes", sprite)).toBe(worldImage("space", sprite));
      expect(IMAGE_NAMES).toContain(worldImage("limbes", sprite));
    }
  });
});

describe("free art of the website", () => {
  const versioned = (name: string) => new URL(`../assets/${name}.png`, import.meta.url);

  it("leaves the downloadable game on the pack: only Limbes comes from src/assets", () => {
    expect(packImageNames(false)).toEqual(IMAGE_NAMES);
    for (const name of FREE_ART_BACKGROUNDS) expect(usesVersionedImage(name, false)).toBe(false);
    for (const name of LIMBES_BACKGROUNDS) expect(usesVersionedImage(name, false)).toBe(true);
  });

  it("takes every world background and the font from src/assets, and nothing else of the pack", () => {
    const pack = packImageNames(true);
    for (let level = 1; level <= 8; level++) {
      for (const world of ["space", "arcade"] as const) {
        const name = backgroundImage(world, level);
        expect(pack).not.toContain(name);
        expect(FREE_ART_BACKGROUNDS).toContain(name);
        expect(existsSync(versioned(name)), name).toBe(true);
      }
    }
    expect(pack.length + FREE_ART_BACKGROUNDS.length + PACK_FONTS.length).toBe(IMAGE_NAMES.length);
  });

  it("keeps the pack's font in the downloadable game", () => {
    for (const world of WORLDS) {
      expect(fontImage(world, false)).toBe(worldImage(world, "font"));
      expect(packImageNames(false)).toContain(fontImage(world, false));
    }
  });

  it("draws the website's own font, and loads no font of the pack but the menu's", () => {
    const packFonts = IMAGE_NAMES.filter((name) => name.endsWith("font") && name !== MENU_FONT);
    expect([...PACK_FONTS].sort()).toEqual(packFonts.sort());
    const pack = packImageNames(true, false);
    for (const name of PACK_FONTS) expect(pack).not.toContain(name);
    for (const world of WORLDS) {
      expect(fontImage(world, true)).toBe(freeArtFont(world));
      expect(usesVersionedImage(freeArtFont(world), true)).toBe(true);
      expect(usesVersionedImage(freeArtFont(world), false)).toBe(false);
    }
    expect(freeArtFont("limbes")).not.toBe(freeArtFont("space"));
  });

  it("draws the font at the size of fonte.gif, 800x24 with transparency", () => {
    for (const world of WORLDS) {
      const png = readFileSync(versioned(freeArtFont(world)));
      // IHDR: width and height at bytes 16 and 20, colour type 6 = RGBA.
      expect(png.readUInt32BE(16), world).toBe(800);
      expect(png.readUInt32BE(20), world).toBe(GLYPH_H + 2);
      expect(png[25], world).toBe(6);
    }
  });

  it("dims Space and Arcade to x0.65, and leaves Limbes as the downloadable game has it", () => {
    expect(freeArtDim("space")).toBe(FREE_ART_DIM);
    expect(freeArtDim("arcade")).toBe(FREE_ART_DIM);
    expect(1 - FREE_ART_DIM).toBeCloseTo(0.65);
    expect(freeArtDim("limbes")).toBe(0);
  });

  it("finds the walls of each world versioned, Limbes with its own", () => {
    for (const world of WORLDS) {
      const { left, right } = freeArtWalls(world);
      expect(existsSync(versioned(left)), left).toBe(true);
      expect(existsSync(versioned(right)), right).toBe(true);
    }
    expect(freeArtWalls("limbes")).not.toEqual(freeArtWalls("space"));
  });

  it("skips the images only the menu leads to, when the menu cannot show", () => {
    const slides = [...BOOT_SLIDES, ...CREDITS_SLIDES].flatMap((s) =>
      s.text ? [s.image, s.text] : [s.image],
    );
    for (const name of [...slides, "backgrounds/title", "sprites/menu", MENU_FONT]) {
      expect(MENU_IMAGES).toContain(name);
    }
    for (const freeArt of [false, true]) {
      const pack = packImageNames(freeArt, false);
      for (const name of MENU_IMAGES) expect(pack).not.toContain(name);
      expect(pack.length + MENU_IMAGES.length).toBe(packImageNames(freeArt).length);
    }
    expect(packImageNames(false, true)).toEqual(IMAGE_NAMES);
  });

  it("gives each background 16 colours, 0 and 15 black (§3.5)", () => {
    const colors = parseBackgroundPalettes(
      JSON.parse(
        readFileSync(new URL("../assets/backgrounds/colors.json", import.meta.url), "utf8"),
      ),
    );
    for (const name of FREE_ART_BACKGROUNDS) {
      const entry = colors[name.replace("backgrounds/", "")];
      expect(entry, name).toBeDefined();
      expect(entry![0]).toEqual(entry![15]);
      expect(entry![0]).toEqual([0, 0, 0]);
    }
  });
});
