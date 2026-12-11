import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RELEASES, SHOWN_RELEASES, splitReleases, type Release } from "./releases";

const rootVersion = (
  JSON.parse(readFileSync(new URL("../../../../../package.json", import.meta.url), "utf8")) as {
    version: string;
  }
).version;

const parse = (version: string): number[] => version.split(".").map(Number);

describe("releases", () => {
  it("opens on the version shown on the profile", () => {
    expect(__APP_VERSION__).toBe(rootVersion);
    expect(RELEASES[0]?.version).toBe(rootVersion);
  });

  it("lists releases newest first, each with something to read", () => {
    for (let i = 1; i < RELEASES.length; i++) {
      const [newer, older] = [parse(RELEASES[i - 1]!.version), parse(RELEASES[i]!.version)];
      const diff = newer.map((n, k) => n - older[k]!).find((d) => d !== 0);
      expect(diff).toBeGreaterThan(0);
    }
    for (const release of RELEASES) {
      expect(release.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(release.added.length + release.fixed.length).toBeGreaterThan(0);
    }
  });

  it("dates each release and writes every item in French and English", () => {
    for (const release of RELEASES) {
      expect(release.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(release.date))).toBe(false);
      for (const item of [...release.added, ...release.fixed]) {
        expect(item.fr.trim()).not.toBe("");
        expect(item.en.trim()).not.toBe("");
      }
    }
  });
});

describe("splitReleases", () => {
  const release = (version: string): Release => ({
    version,
    date: "",
    added: [{ fr: "x", en: "x" }],
    fixed: [],
  });

  it("shows the two latest releases and hides nothing below three", () => {
    expect(SHOWN_RELEASES).toBe(2);
    const { latest, older } = splitReleases([release("2.0.1"), release("2.0.0")]);
    expect(latest.map((r) => r.version)).toEqual(["2.0.1", "2.0.0"]);
    expect(older).toEqual([]);
  });

  it("moves every older release to the history from the third one", () => {
    const list = ["2.2.0", "2.1.0", "2.0.1", "2.0.0"].map(release);
    const { latest, older } = splitReleases(list);
    expect(latest.map((r) => r.version)).toEqual(["2.2.0", "2.1.0"]);
    expect(older.map((r) => r.version)).toEqual(["2.0.1", "2.0.0"]);
  });
});
