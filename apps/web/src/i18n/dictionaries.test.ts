import { describe, expect, it } from "vitest";
import { en } from "./en";
import { fr } from "./fr";
import { DEFAULT_LANGUAGE, getLanguage, isLanguage } from "./language";

/** Every leaf of a dictionary, by path: its kind, and its arity for a function. */
function shape(value: unknown, path = ""): Record<string, string> {
  if (typeof value === "function") return { [path]: `function/${value.length}` };
  if (typeof value === "string") return { [path]: "string" };
  if (Array.isArray(value)) return { [path]: `array/${value.length}` };
  return Object.entries(value as Record<string, unknown>).reduce(
    (all, [key, child]) => ({ ...all, ...shape(child, path ? `${path}.${key}` : key) }),
    {},
  );
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "function") return [];
  return Object.values(value as object).flatMap(strings);
}

describe("dictionaries", () => {
  it("have the same keys, kinds and arities in French and English", () => {
    expect(shape(en)).toEqual(shape(fr));
  });

  it("have no empty text", () => {
    for (const text of [...strings(fr), ...strings(en)]) expect(text.trim()).not.toBe("");
  });

  it("write English ordinals", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 103].map(en.format.rank)).toEqual([
      "1st",
      "2nd",
      "3rd",
      "4th",
      "11th",
      "12th",
      "13th",
      "21st",
      "22nd",
      "103rd",
    ]);
    expect([1, 2].map(fr.format.rank)).toEqual(["1er", "2e"]);
  });
});

describe("language", () => {
  it("knows French and English only", () => {
    expect(isLanguage("fr")).toBe(true);
    expect(isLanguage("en")).toBe(true);
    expect(isLanguage("de")).toBe(false);
    expect(isLanguage(null)).toBe(false);
  });

  it("starts in French without storage", () => {
    expect(DEFAULT_LANGUAGE).toBe("fr");
    expect(getLanguage()).toBe("fr");
  });
});
