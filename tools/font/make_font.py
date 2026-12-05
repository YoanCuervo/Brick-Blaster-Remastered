"""In-game font of the website, one image per world, coloured like the world's walls.

Same grid as fonte.gif, which the downloadable game keeps: the characters of FONT_CHARS,
glyphs of 15x22 at (1 + 16 i, 1) in an 800x24 image (packages/game/src/render/font.ts).
Glyphs are drawn on a 5x7 grid whose cells are 3 or 2 px wide, so strokes stay thick at
the game's 1:1 scale; the background is transparent.

usage: tools/.venv/Scripts/python.exe tools/font/make_font.py
"""
from pathlib import Path

from PIL import Image

# FONT_CHARS, GLYPH_W, GLYPH_H and GLYPH_PITCH of packages/game/src/render/font.ts.
CHARS = "abcdefghijklmnopqrstuvwxyz0123456789+-#!?:.& "
GLYPH_W, GLYPH_H, PITCH = 15, 22, 16
IMG_W, IMG_H = 800, 24
OUT = Path(__file__).resolve().parents[2] / "packages" / "game" / "src" / "assets" / "fonts"

# Pixel size of each column and row of the design grid: a 13x20 body, plus a 1 px outline.
COLS = [3, 2, 3, 2, 3]
ROWS = [3, 3, 3, 2, 3, 3, 3]
BODY_W, BODY_H = sum(COLS), sum(ROWS)

GLYPHS = {
    "a": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "b": ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    "c": [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
    "d": ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    "e": ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    "f": ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    "g": [".####", "#....", "#....", "#..##", "#...#", "#...#", ".####"],
    "h": ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "i": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
    "j": ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
    "k": ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    "l": ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    "m": ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    "n": ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
    "o": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "p": ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    "q": [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    "r": ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    "s": [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    "t": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    "u": ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "v": ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    "w": ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
    "x": ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    "y": ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    "z": ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
    "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
    "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    "5": ["#####", "#....", "#....", "####.", "....#", "....#", "####."],
    "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
    "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
    "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
    "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
    "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
    "#": [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
    "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
    "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
    ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
    ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
    "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
    " ": ["....."] * 7,
}

# Per world (walls of packages/game/src/assets/walls): outline, body ramp from top to bottom,
# highlight of the top-left edges.
PALETTES = {
    "space": (
        (8, 14, 44),
        [(236, 248, 255), (150, 206, 255), (70, 130, 230), (40, 78, 180)],
        (255, 255, 255),
    ),
    "arcade": (
        (40, 10, 4),
        [(255, 250, 200), (255, 214, 64), (250, 140, 20), (200, 70, 20)],
        (255, 255, 240),
    ),
    "limbes": (
        (26, 0, 8),
        [(255, 220, 230), (255, 120, 150), (210, 30, 70), (130, 10, 40)],
        (255, 240, 245),
    ),
}


def body(rows):
    """Body mask of a glyph, with the outer corner pixel of each stroke end cut off."""
    xs = [sum(COLS[:i]) for i in range(len(COLS))]
    ys = [sum(ROWS[:j]) for j in range(len(ROWS))]
    full = [[False] * BODY_W for _ in range(BODY_H)]
    for j, row in enumerate(rows):
        for i, cell in enumerate(row):
            if cell == "#":
                for y in range(ys[j], ys[j] + ROWS[j]):
                    for x in range(xs[i], xs[i] + COLS[i]):
                        full[y][x] = True

    def on(x, y):
        return 0 <= x < BODY_W and 0 <= y < BODY_H and full[y][x]

    return [
        [
            full[y][x]
            and not any(
                not on(x + dx, y) and not on(x, y + dy) and not on(x + dx, y + dy)
                for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1))
            )
            for x in range(BODY_W)
        ]
        for y in range(BODY_H)
    ]


def mix(a, b, t):
    return tuple(round(p + (q - p) * t) for p, q in zip(a, b))


def ramp(stops, t):
    n = len(stops) - 1
    i = min(int(t * n), n - 1)
    return mix(stops[i], stops[i + 1], t * n - i)


def glyph(rows, palette):
    outline, stops, highlight = palette
    mask = body(rows)
    img = Image.new("RGBA", (GLYPH_W, GLYPH_H), (0, 0, 0, 0))
    px = img.load()

    def on(x, y):
        return 0 <= x < BODY_W and 0 <= y < BODY_H and mask[y][x]

    for y in range(-1, BODY_H + 1):
        for x in range(-1, BODY_W + 1):
            if on(x, y):
                c = ramp(stops, y / (BODY_H - 1))
                if not on(x, y - 1) or not on(x - 1, y):
                    c = mix(c, highlight, 0.6)
                if not on(x + 1, y) or not on(x, y + 1):
                    c = mix(c, outline, 0.35)
                px[x + 1, y + 1] = (*c, 255)
            elif any(on(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                px[x + 1, y + 1] = (*outline, 255)
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for world, palette in PALETTES.items():
        img = Image.new("RGBA", (IMG_W, IMG_H), (0, 0, 0, 0))
        for i, ch in enumerate(CHARS):
            img.paste(glyph(GLYPHS[ch], palette), (1 + PITCH * i, 1))
        img.save(OUT / f"{world}.png", optimize=True)
        print(OUT / f"{world}.png")


if __name__ == "__main__":
    main()
