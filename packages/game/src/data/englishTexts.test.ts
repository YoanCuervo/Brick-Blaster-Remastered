import { describe, expect, it } from "vitest";
import {
  BONUS_KEYS,
  FINAL_LINES,
  MENU_COUNT,
  MENU_ITEMS,
  STATUS_KEYS,
  type GameTexts,
  type MenuText,
} from "./config";
import { FINAL_WIDTH, MENU_WIDTH, MESSAGE_WIDTH, centre, englishTexts } from "./englishTexts";
import { FONT_CHARS } from "../render/font";

const french: GameTexts = {
  status: Object.fromEntries(STATUS_KEYS.map((k) => [k, "fr"])) as GameTexts["status"],
  bonus: Object.fromEntries(BONUS_KEYS.map((k) => [k, "fr"])) as GameTexts["bonus"],
  menuBegin: ["begin", "begin"],
  menus: Array.from({ length: MENU_COUNT }, (_, m) =>
    Array.from({ length: MENU_ITEMS }, (_, q): MenuText => [`label ${m}${q}`, `title ${m}`]),
  ),
  menuLast: ["last", "last"],
  final: Array.from({ length: FINAL_LINES }, () => "fr"),
  finalDual: Array.from({ length: FINAL_LINES }, () => "fr"),
};
const english = englishTexts(french);

const drawable = (text: string) => [...text].every((ch) => FONT_CHARS.includes(ch));

describe("englishTexts", () => {
  it("centres a text on a width, the extra space on the right", () => {
    expect(centre("ab", 5)).toBe(" ab  ");
    expect(centre("", 3)).toBe("   ");
  });

  it("gives every message the width of the cfg, in characters of the font", () => {
    for (const text of [...Object.values(english.status), ...Object.values(english.bonus)]) {
      expect(text).toHaveLength(MESSAGE_WIDTH);
      expect(drawable(text), text).toBe(true);
    }
    expect(english.status.off.trim()).toBe("");
  });

  it("names the worlds and difficulties that score tables show, and keeps the other menus", () => {
    expect(english.menus).toHaveLength(MENU_COUNT);
    expect(english.menus[3]!.map(([label]) => label.trim())).toEqual([
      "space",
      "arcade",
      "limbo",
      "back",
    ]);
    expect(english.menus[4]!.map(([label]) => label.trim())).toEqual([
      "easy",
      "medium",
      "hard",
      "back",
    ]);
    for (const m of [3, 4]) {
      for (const item of english.menus[m]!) {
        for (const text of item) {
          expect(text).toHaveLength(MENU_WIDTH);
          expect(drawable(text), text).toBe(true);
        }
      }
    }
    for (const m of [0, 1, 2, 5, 6]) expect(english.menus[m]).toBe(french.menus[m]);
    expect(english.menuBegin).toBe(french.menuBegin);
  });

  it("writes the end screens on 13 lines of the cfg's width", () => {
    for (const lines of [english.final, english.finalDual]) {
      expect(lines).toHaveLength(FINAL_LINES);
      for (const line of lines) {
        expect(line).toHaveLength(FINAL_WIDTH);
        expect(drawable(line), line).toBe(true);
      }
    }
    expect(english.final[3]!.trim()).toBe("congratulations!");
  });
});
