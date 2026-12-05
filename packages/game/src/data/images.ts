const range = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${prefix}_${i + 1}`);

/** World order of the world menu. Limbes takes the empty quadrant and is not in the original. */
export const WORLDS = ["space", "arcade", "limbes"] as const;
export type World = (typeof WORLDS)[number];

/** Worlds the asset pack holds: space loads sprite0.pal, arcade sprite1.pal (0x40172A). */
export const ORIGINAL_WORLDS = ["space", "arcade"] as const;
export type OriginalWorld = (typeof ORIGINAL_WORLDS)[number];

/** Limbes has no sprites of its own: it borrows those of space, and their palette. */
export const WORLD_SKIN: Record<World, OriginalWorld> = {
  space: "space",
  arcade: "arcade",
  limbes: "space",
};

/** In-game sprites, re-paletted per world with index 0 transparent (extract_assets.py). */
export const WORLD_SPRITES = ["sprite_sheet", "font", "monsters"] as const;
export type WorldSprite = (typeof WORLD_SPRITES)[number];

export const worldImage = (world: World, sprite: WorldSprite) =>
  `sprites/${WORLD_SKIN[world]}/${sprite}`;

/** Backgrounds per world: resource/0W_0N.gif (W = world digit). */
export const WORLD_BACKGROUNDS = 8;

/** Not in the original: versioned in src/assets, made by tools/limbes/make_backgrounds.py. */
export const LIMBES_BACKGROUNDS = range("backgrounds/limbes", WORLD_BACKGROUNDS);
/** They have no palette of their own: colours 0..15 of the screen stay those of this one (§3.5). */
export const FREE_BACKGROUND_COLORS = "backgrounds/space_1";

/**
 * The website's own art (tools/backgrounds/make_backgrounds.py, versioned in src/assets): world
 * backgrounds under the pack's names, and walls drawn instead of the sheet's. The downloadable
 * game keeps the pack's, untouched.
 */
export const FREE_ART_BACKGROUNDS = ORIGINAL_WORLDS.flatMap((world) =>
  range(`backgrounds/${world}`, WORLD_BACKGROUNDS),
);

/** Walls of the free art: each world has its own, Limbes included. */
export const freeArtWalls = (world: World) => ({
  left: `walls/${world}_left`,
  right: `walls/${world}_right`,
});

/**
 * Black veil over the play area of the free art's Space and Arcade backgrounds: full-colour
 * photos and renders, brighter than the pack's, tire the eye that follows the ball. ×0.65 brings
 * them to the pack's mean luminance. Limbes keeps its backgrounds as the downloadable game has them.
 */
export const FREE_ART_DIM = 0.35;
export const freeArtDim = (world: World) => (world === "limbes" ? 0 : FREE_ART_DIM);

/** In-game font of the free art: each world has its own, Limbes included (tools/font/make_font.py). */
export const freeArtFont = (world: World) => `fonts/${world}`;

/** fonte.gif and its per-world copies: the free art draws none of them. */
export const PACK_FONTS = [
  "sprites/font",
  ...ORIGINAL_WORLDS.map((world) => worldImage(world, "font")),
];

/** In-game font of `world`: the pack's, or the website's own with the free art. */
export const fontImage = (world: World, freeArt: boolean) =>
  freeArt ? freeArtFont(world) : worldImage(world, "font");

/** Whether a versioned image is used: Limbes always, the free art only on the website. */
export const usesVersionedImage = (name: string, freeArt: boolean) =>
  freeArt || LIMBES_BACKGROUNDS.includes(name);

/**
 * Pack images to load: with the free art, the world backgrounds and the in-game font come from
 * src/assets; without the menu, nothing that only the menu leads to.
 */
export const packImageNames = (freeArt: boolean, menu = true) =>
  IMAGE_NAMES.filter(
    (name) =>
      !(freeArt && (FREE_ART_BACKGROUNDS.includes(name) || PACK_FONTS.includes(name))) &&
      (menu || !MENU_IMAGES.includes(name)),
  );

/** 0x407430: background N = 1 + ((level − 1) & 7), so they cycle every 8 levels. */
export function backgroundImage(world: World, level: number): string {
  const slot = (level - 1) & (WORLD_BACKGROUNDS - 1);
  if (world === "limbes") return LIMBES_BACKGROUNDS[slot]!;
  return `backgrounds/${world}_${slot + 1}`;
}

/** Indices 1..15 of the sprite sheet, recoloured per background (§3.5, render/recolor.ts). */
export const SHEET_LOW_MASK = "sprites/sprite_sheet_low";

/** Frame colours 112..127 of the active-bonus icons (§3.5, render/flash.ts). */
export const SHEET_FLASH_MASK = "sprites/sprite_sheet_flash";

/** Palette entries of menu.gif, for the pulse of the hovered quadrant (render/menu.ts). */
export const MENU_INDEX_MASK = "sprites/menu_index";

/** fonte.gif under the menu palette. */
export const MENU_FONT = "sprites/menu_font";

/** Screen N of the credits, in the order of the overlay. */
export const creditImage = (n: number) => `credits/credit_${n}`;
/** Its entries 0xE0..0xFF, which 0x401BD5 fades in first. */
export const creditText = (n: number) => `${creditImage(n)}_text`;
const CREDIT_IMAGES = 6;
const CREDIT_NAMES = Array.from({ length: CREDIT_IMAGES }, (_, i) => [
  creditImage(i + 1),
  creditText(i + 1),
]).flat();

/**
 * Images reached only through the menu: its screen, the slides before it and the credits it
 * opens. A game started with `menu: false` never shows them (the website's pages).
 */
export const MENU_IMAGES = [
  "backgrounds/title",
  "backgrounds/media",
  "sprites/menu",
  MENU_INDEX_MASK,
  MENU_FONT,
  ...CREDIT_NAMES,
];

/** Every PNG written by tools/extract/extract_assets.py, without extension. */
export const IMAGE_NAMES = [
  "backgrounds/title",
  "backgrounds/media",
  ...ORIGINAL_WORLDS.flatMap((world) => range(`backgrounds/${world}`, WORLD_BACKGROUNDS)),
  "sprites/sprite_sheet",
  SHEET_LOW_MASK,
  SHEET_FLASH_MASK,
  "sprites/font",
  "sprites/menu",
  MENU_INDEX_MASK,
  MENU_FONT,
  "sprites/monsters",
  ...CREDIT_NAMES,
  ...ORIGINAL_WORLDS.flatMap((world) => WORLD_SPRITES.map((sprite) => worldImage(world, sprite))),
];

export type Images = ReadonlyMap<string, HTMLImageElement>;

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`failed to load image ${url}`));
    img.src = url;
  });
}

export async function loadImages(base: string, names: readonly string[]): Promise<Images> {
  const images = await Promise.all(names.map((name) => loadImage(`${base}${name}.png`)));
  return new Map(names.map((name, i) => [name, images[i]!]));
}
