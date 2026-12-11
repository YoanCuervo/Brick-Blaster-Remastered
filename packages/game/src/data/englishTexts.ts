// Not in the original: the website's English game. blaster.cfg stays French and untouched.
import type { BonusKey, GameTexts, MenuText, StatusKey } from "./config";

/** Widths of the cfg texts, which the screens lay out as they are. */
export const MESSAGE_WIDTH = 18;
export const MENU_WIDTH = 22;
export const FINAL_WIDTH = 27;

export function centre(text: string, width: number): string {
  const left = (width - text.length) >> 1;
  return " ".repeat(left) + text + " ".repeat(width - text.length - left);
}

const STATUS: Record<StatusKey, string> = {
  off: "",
  ready: "ready?",
  over: "game over",
  again: "play again",
  editor: "level editor",
  paused: "paused",
  demo: "demo",
  test: "test",
};

const BONUS: Record<BonusKey, string> = {
  "3_ball": "1 ball",
  "6_ball": "3 balls",
  "9_ball": "6 balls",
  "20_ball": "20 balls",
  death: "life lost",
  new_life: "extra life",
  shoot: "missile",
  slow_ball: "slower",
  fast_ball: "faster",
  iron_ball: "iron ball",
  telepod: "teleporter",
  night: "points x2",
  small_ship: "small ship",
  large_ship: "large ship",
  reverse: "reverse",
  next_level: "next level",
  del_monster: "apocalypse",
  magnetic: "magnet",
  add_monster: "summon monster",
  ghost: "ghost",
  bonus: "+100 pts",
  malus: "-100 pts",
  mini_shoot: "shots",
  collision: "collision",
};

/**
 * Only the menus the website shows: the score tables take their titles from the names of the
 * worlds and difficulties (ui/scores.ts). The others stay as in the cfg.
 */
const WORLD_MENU = 3;
const DIFFICULTY_MENU = 4;
const MENUS: Record<number, readonly (readonly [string, string])[]> = {
  [WORLD_MENU]: [
    ["space", "select world"],
    ["arcade", "select world"],
    ["limbo", "select world"],
    ["back", "select world"],
  ],
  [DIFFICULTY_MENU]: [
    ["easy", "difficulty"],
    ["medium", "difficulty"],
    ["hard", "difficulty"],
    ["back", "difficulty"],
  ],
};

const FINAL = [
  "",
  "",
  "",
  "congratulations!",
  "",
  "",
  "you really are",
  "an ace!!",
  "",
  "see you next time",
  "maybe in another",
  "dimension!",
  "",
];

const FINAL_DUAL = [
  "",
  "",
  "",
  "----------",
  "winner",
  "",
  "player ???",
  "----------",
  "",
  "",
  "",
  "",
  "",
];

function mapValues<K extends string>(texts: Record<K, string>, width: number): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const key of Object.keys(texts) as K[]) out[key] = centre(texts[key], width);
  return out;
}

const menuText = ([label, title]: readonly [string, string]): MenuText => [
  centre(label, MENU_WIDTH),
  centre(title, MENU_WIDTH),
];

/** The texts of the cfg, French, with what the website shows in English. */
export function englishTexts(french: GameTexts): GameTexts {
  return {
    ...french,
    status: mapValues(STATUS, MESSAGE_WIDTH),
    bonus: mapValues(BONUS, MESSAGE_WIDTH),
    menus: french.menus.map((items, m) => MENUS[m]?.map(menuText) ?? items),
    final: FINAL.map((line) => centre(line, FINAL_WIDTH)),
    finalDual: FINAL_DUAL.map((line) => centre(line, FINAL_WIDTH)),
  };
}
