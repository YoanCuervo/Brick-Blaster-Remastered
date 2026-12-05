"""Backgrounds of Space and Arcade for the web version, and the 16 colours each one brings.

Same layout as the original: an image in the play area, a side decor shared by the 8
backgrounds of a world. Space frames free photos (tools/backgrounds/sources, see CREDITS.md)
or renders its subject; Arcade is procedural. The images are full colour: the engine only
needs, per background, the 16 colours of the screen palette it recolours the sprites with
(§3.5, 0x407430), written to colors.json with colours 0 and 15 black.

usage: tools/.venv/Scripts/python.exe tools/backgrounds/make_backgrounds.py
"""
import json
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

WIDTH, HEIGHT = 640, 480
# PADDLE_X_MIN and PLAY_RIGHT of packages/game/src/game/paddle.ts; walls cover 42 px on each side.
PLAY_LEFT, PLAY_RIGHT, WALL_W = 112, 528, 42
COLOURS = 16
# Procedural renders are drawn this many times larger, then reduced: sharp, unaliased edges.
SS = 3
ROOT = Path(__file__).resolve().parents[2]
SOURCES = Path(__file__).resolve().parent / "sources"
OUT = ROOT / "packages" / "game" / "src" / "assets" / "backgrounds"

# Colours of the website charter (apps/web/src/styles/tokens.css).
CHARTER_BLUE = (49, 94, 219)


# ---------------------------------------------------------------- helpers


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c1, c2, t):
    return tuple(lerp(p, q, t) for p, q in zip(c1, c2))


def ramp_lut(stops):
    """256-entry RGB lookup over (position, colour) stops."""
    lut = []
    for v in range(256):
        t = v / 255
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if t <= b:
                u = (t - a) / (b - a) if b > a else 0
                lut.append(tuple(round(lerp(p, q, u)) for p, q in zip(ca, cb)))
                break
    return lut


def ramp(grey, stops):
    """Maps a grey image onto a colour ramp."""
    lut = ramp_lut(stops)
    return Image.merge("RGB", [grey.point([c[i] for c in lut]) for i in range(3)])


def levels(image, black=0, white=255, gamma=1.0, gain=(1, 1, 1)):
    bands = []
    for band, g in zip(image.split(), gain):
        lut = []
        for v in range(256):
            t = min(1, max(0, (v - black) / (white - black)))
            lut.append(min(255, round(255 * t**gamma * g)))
        bands.append(band.point(lut))
    return Image.merge("RGB", bands)


def place(src, anchor, scale, angle, size, at):
    """src rotated by angle (degrees) and scaled about anchor, which lands on at."""
    if scale < 1:
        # Shrink first with a proper filter: the affine transform alone aliases.
        src = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
        anchor, scale = (anchor[0] * scale, anchor[1] * scale), 1
    r = math.radians(angle)
    a, b = math.cos(r) / scale, math.sin(r) / scale
    d, e = -math.sin(r) / scale, math.cos(r) / scale
    ox, oy = at
    cx, cy = anchor
    matrix = (a, b, cx - a * ox - b * oy, d, e, cy - d * ox - e * oy)
    return src.transform(size, Image.AFFINE, matrix, Image.BICUBIC, fillcolor=(0, 0, 0))


def sharpen(image, amount=80):
    return image.filter(ImageFilter.UnsharpMask(radius=1.2, percent=amount, threshold=2))


def noise(size, cells, seed, octaves=5, persistence=0.55):
    """Fractal value noise in 0..255, reproducible: upscaled random grids."""
    rng = random.Random(seed)
    w, h = size
    total = [0.0] * (w * h)
    amp, norm = 1.0, 0.0
    for o in range(octaves):
        gw, gh = max(2, round(w / cells * 2**o)), max(2, round(h / cells * 2**o))
        grid = Image.new("F", (gw, gh))
        grid.putdata([rng.random() for _ in range(gw * gh)])
        layer = grid.resize(size, Image.BICUBIC).get_flattened_data()
        total = [t + v * amp for t, v in zip(total, layer)]
        norm += amp
        amp *= persistence
    out = Image.new("L", size)
    out.putdata([min(255, max(0, round(t / norm * 255))) for t in total])
    return out


def contrast(grey, low, high):
    """Stretches low..high of a grey image to 0..255."""
    return grey.point(lambda v: min(255, max(0, round((v - low) * 255 / (high - low)))))


def starfield(size, seed, count, tint=(1, 1, 1), bright=0.12):
    """Sharp one-pixel stars, a few brighter ones with a small cross."""
    rng = random.Random(seed)
    img = Image.new("RGB", size)
    px = img.load()
    w, h = size
    for _ in range(count):
        x, y = rng.randrange(w), rng.randrange(h)
        v = rng.randint(150, 255) if rng.random() < bright else rng.randint(40, 140)
        colour = tuple(min(255, round(v * t * rng.uniform(0.85, 1.15))) for t in tint)
        px[x, y] = colour
        if v > 200:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < w and 0 <= y + dy < h:
                    px[x + dx, y + dy] = tuple(c * 2 // 5 for c in colour)
    return img


def screen(a, b):
    return ImageChops.screen(a, b)


def source(name):
    return Image.open(SOURCES / f"{name}.jpg").convert("RGB")


def glow_sprite(sigma, colour, peak=1.0):
    """A gaussian spot as an RGB image, for screening onto a layer."""
    r = int(sigma * 3.5) + 1
    size = 2 * r + 1
    spot = Image.new("L", (size, size))
    spot.putdata(
        [
            round(255 * peak * math.exp(-((x - r) ** 2 + (y - r) ** 2) / (2 * sigma * sigma)))
            for y in range(size)
            for x in range(size)
        ]
    )
    return Image.merge("RGB", [spot.point(lambda v, k=k: round(v * k / 255)) for k in colour]), r


def add_glow(layer, x, y, sigma, colour, peak=1.0):
    sprite, r = glow_sprite(sigma, colour, peak)
    box = (round(x) - r, round(y) - r)
    patch = layer.crop((*box, box[0] + sprite.width, box[1] + sprite.height))
    layer.paste(screen(patch, sprite), box)


# ---------------------------------------------------------------- space

SPACE_SIZE = (PLAY_RIGHT - PLAY_LEFT, HEIGHT)


def saturn_render():
    """Saturn and its open rings, ray traced: rings slant down to the right, as in the original."""
    w, h = SPACE_SIZE[0] * SS, SPACE_SIZE[1] * SS
    cx, cy, radius = 270 * SS, 190 * SS, 112 * SS
    tilt, incl = math.radians(26), math.radians(30)
    ct, st = math.cos(tilt), math.sin(tilt)
    ci, si = math.cos(incl), math.sin(incl)
    axis = (0.0, -ci, si)
    light = (-0.62, -0.42, 0.66)
    norm = math.sqrt(sum(v * v for v in light))
    light = tuple(v / norm for v in light)
    light_axis = sum(p * q for p, q in zip(light, axis))

    rng = random.Random(11)
    # Band colours along the latitude, and a radial texture for the rings.
    band_tex = [rng.random() for _ in range(64)]
    ring_tex = [rng.random() for _ in range(400)]

    def smooth(tex, t):
        t = max(0.0, min(0.9999, t)) * (len(tex) - 1)
        i = int(t)
        f = t - i
        f = f * f * (3 - 2 * f)
        return lerp(tex[i], tex[min(i + 1, len(tex) - 1)], f)

    def ring(r):
        """Opacity and colour of the rings at r planet radii."""
        if r < 1.24 or r > 2.27:
            return 0.0, None
        grain = 0.75 + 0.25 * smooth(ring_tex, (r - 1.24) / 1.03)
        if r < 1.53:
            return 0.3 * grain, (150, 128, 104)
        if r < 1.95:
            return min(1.0, 1.05 * grain), mix((222, 196, 154), (238, 218, 178), (r - 1.53) / 0.42)
        if r < 2.02:
            return 0.06, (90, 80, 70)
        if 2.205 < r < 2.218:
            return 0.12, (90, 80, 70)
        return 0.85 * grain, (204, 180, 142)

    def band(sin_lat):
        lat = math.asin(max(-1.0, min(1.0, sin_lat)))
        t = smooth(band_tex, (lat / math.pi + 0.5))
        base = mix((176, 128, 82), (232, 204, 150), t)
        # Darker, cooler polar regions.
        polar = max(0.0, abs(sin_lat) - 0.82) / 0.18
        return mix(base, (120, 110, 100), polar * 0.7)

    img = Image.new("RGBA", (w, h))
    px = img.load()
    for y in range(h):
        dy = y - cy
        for x in range(w):
            dx = x - cx
            u = (dx * ct + dy * st) / radius
            v = (-dx * st + dy * ct) / radius
            planet = None
            d2 = u * u + v * v
            nz = math.sqrt(1 - d2) if d2 < 1 else None
            if nz is not None:
                n = (u, v, nz)
                lit = max(0.0, sum(p * q for p, q in zip(n, light)))
                shade = 0.04 + 0.96 * lit**0.85
                colour = band(sum(p * q for p, q in zip(n, axis)))
                # Shadow of the rings on the globe.
                if light_axis != 0:
                    t = -sum(p * q for p, q in zip(n, axis)) / light_axis
                    if t > 0:
                        q = tuple(p + t * l for p, l in zip(n, light))
                        a, _ = ring(math.sqrt(sum(c * c for c in q)))
                        shade *= 1 - 0.75 * a
                planet = tuple(c * shade for c in colour)
            zr = v * ci / si
            rr = math.sqrt(u * u + (v / si) ** 2)
            alpha, rc = ring(rr)
            out, cover = (0.0, 0.0, 0.0), 0.0
            if planet is not None:
                out, cover = planet, 1.0
            if alpha > 0 and (nz is None or zr > nz):
                q = (u, v, zr)
                b = sum(p * l for p, l in zip(q, light))
                c = sum(p * p for p in q) - 1
                shadowed = b * b - c > 0 and -b + math.sqrt(b * b - c) > 0
                lit = 0.12 if shadowed else 0.95
                rc = tuple(k * lit for k in rc)
                out = mix(out, rc, alpha)
                cover = cover + (1 - cover) * alpha
            if cover > 0:
                px[x, y] = tuple(round(min(255, c / cover if cover else 0)) for c in out) + (round(255 * cover),)
    img = img.resize(SPACE_SIZE, Image.LANCZOS)
    return img


def space_1():
    """Saturn, its rings wide open and slanting down to the right; a small moon."""
    sky = starfield(SPACE_SIZE, 101, 900)
    moon = Image.new("RGBA", (16 * SS, 16 * SS))
    for y in range(moon.height):
        for x in range(moon.width):
            u, v = (x - 8 * SS) / (7 * SS), (y - 8 * SS) / (7 * SS)
            if u * u + v * v < 1:
                lit = max(0.0, -0.6 * u - 0.4 * v + 0.7 * math.sqrt(1 - u * u - v * v))
                k = 0.08 + 0.9 * lit
                moon.putpixel((x, y), (round(170 * k), round(160 * k), round(150 * k), 255))
    sky.paste(moon.resize((16, 16), Image.LANCZOS), (54, 244), moon.resize((16, 16), Image.LANCZOS))
    planet = saturn_render()
    sky.paste(planet, (0, 0), planet)
    return levels(sky, 0, 255, 1.3, (0.8, 0.68, 0.56))


def space_2():
    """A spiral galaxy seen at a slant: yellow core, grey-blue arms."""
    img = place(source("andromeda"), (512, 330), 0.95, 12, SPACE_SIZE, (200, 150))
    grey = img.convert("L")
    tone = ramp(
        grey,
        [(0, (0, 0, 0)), (0.12, (8, 9, 14)), (0.35, (52, 56, 72)), (0.6, (150, 128, 72)), (0.82, (236, 206, 110)), (1, (255, 246, 200))],
    )
    img = Image.blend(levels(img, 18, 235, 1.15), tone, 0.65)
    return sharpen(img)


def space_3():
    """Jupiter cut by the right edge, on a deep blue sky."""
    sky = ramp(noise(SPACE_SIZE, 140, 31), [(0, (5, 5, 18)), (0.55, (12, 12, 32)), (1, (30, 30, 58))])
    sky = screen(sky, starfield(SPACE_SIZE, 103, 1400, tint=(0.85, 0.88, 1)))
    planet = place(source("jupiter"), (470, 470), 0.6, -8, SPACE_SIZE, (500, 150))
    planet = sharpen(levels(planet, 10, 255, 1.35, (0.8, 0.52, 0.28)), 110)
    mask = planet.convert("L").point(lambda v: 255 if v > 10 else 0).filter(ImageFilter.GaussianBlur(0.7))
    out = Image.composite(planet, sky, mask)
    add_glow(out, 300, 100, 2.2, (150, 120, 90))
    return out


def space_4():
    """The limb of the Earth, from the top left down the left edge."""
    img = place(source("earth"), (512, 510), 1.6, 140, SPACE_SIZE, (-470, -60))
    # Blue oceans, but clouds kept close to white so the planet reads as the Earth.
    grey = img.convert("L")
    clouds = contrast(grey, 120, 220)
    img = levels(img, 6, 255, 1.25, (0.45, 0.66, 0.85))
    img = Image.composite(levels(img.convert("L").convert("RGB"), 0, 255, 1, (0.8, 0.88, 1)), img, clouds)
    img = sharpen(img, 90)
    mask = grey.point(lambda v: 255 if v > 4 else 0)
    sky = starfield(SPACE_SIZE, 104, 500)
    # Thin atmosphere along the limb.
    rim = mask.filter(ImageFilter.GaussianBlur(4))
    rim = ImageChops.subtract(rim, mask.filter(ImageFilter.MinFilter(3)))
    out = Image.composite(img, sky, mask)
    return screen(out, ramp(rim, [(0, (0, 0, 0)), (1, (70, 120, 200))]))


# Pleiades, the ten brightest: right ascension (hours), declination (degrees), magnitude.
PLEIADES = [
    (3 + 47 / 60 + 29.1 / 3600, 24 + 6 / 60 + 18 / 3600, 2.87),  # Alcyone
    (3 + 49 / 60 + 9.7 / 3600, 24 + 3 / 60 + 12 / 3600, 3.62),  # Atlas
    (3 + 44 / 60 + 52.5 / 3600, 24 + 6 / 60 + 48 / 3600, 3.70),  # Electra
    (3 + 45 / 60 + 49.6 / 3600, 24 + 22 / 60 + 4 / 3600, 3.86),  # Maia
    (3 + 46 / 60 + 19.6 / 3600, 23 + 56 / 60 + 54 / 3600, 4.17),  # Merope
    (3 + 45 / 60 + 12.5 / 3600, 24 + 28 / 60 + 2 / 3600, 4.29),  # Taygeta
    (3 + 49 / 60 + 11.2 / 3600, 24 + 8 / 60 + 12 / 3600, 5.05),  # Pleione
    (3 + 44 / 60 + 48.2 / 3600, 24 + 17 / 60 + 22 / 3600, 5.45),  # Celaeno
    (3 + 45 / 60 + 54.5 / 3600, 24 + 33 / 60 + 16 / 3600, 5.76),  # Asterope
    (3 + 46 / 60 + 2.9 / 3600, 24 + 31 / 60 + 41 / 3600, 6.43),  # Sterope II
]


def space_5():
    """The Pleiades from their real positions: sharp blue-white stars in faint blue wisps."""
    ra0 = sum(s[0] for s in PLEIADES) / len(PLEIADES) * 15
    dec0 = sum(s[1] for s in PLEIADES) / len(PLEIADES)
    rot, scale = math.radians(96), 330
    points = []
    for ra, dec, mag in PLEIADES:
        x = -(ra * 15 - ra0) * math.cos(math.radians(dec0))
        y = -(dec - dec0)
        px = 208 + scale * (x * math.cos(rot) - y * math.sin(rot))
        py = 236 + scale * (x * math.sin(rot) + y * math.cos(rot))
        points.append((px, py, 10 ** (-0.4 * (mag - 2.87))))

    proximity = Image.new("L", SPACE_SIZE)
    draw = ImageDraw.Draw(proximity)
    for x, y, flux in points:
        r = 30 + 60 * flux**0.5
        draw.ellipse((x - r, y - r, x + r, y + r), fill=round(120 + 135 * flux**0.5))
    proximity = proximity.filter(ImageFilter.GaussianBlur(30))
    # Wisps: noise stretched along one direction, as the dust drifts.
    big = (HEIGHT * 2, HEIGHT * 2)
    wisps = noise((big[0] // 4, big[1]), 30, 55).resize(big, Image.BICUBIC).rotate(-30, Image.BICUBIC)
    wisps = wisps.crop(((big[0] - SPACE_SIZE[0]) // 2, (big[1] - SPACE_SIZE[1]) // 2, (big[0] + SPACE_SIZE[0]) // 2, (big[1] + SPACE_SIZE[1]) // 2))
    nebula = ImageChops.multiply(contrast(wisps, 110, 230), proximity)
    img = ramp(nebula, [(0, (0, 0, 0)), (0.5, (10, 22, 70)), (1, (40, 80, 190))])
    img = screen(img, starfield(SPACE_SIZE, 105, 700, tint=(0.85, 0.9, 1)))
    for x, y, flux in points:
        add_glow(img, x, y, 9 + 16 * flux**0.5, (40, 90, 255), 0.3 + 0.45 * flux**0.5)
        add_glow(img, x, y, 3 + 4 * flux**0.5, (120, 170, 255), 0.6)
        add_glow(img, x, y, 1.2 + 1.8 * flux**0.5, (235, 242, 255))
    return img


def space_6():
    """A red emission cloud torn by dark dust lanes, high in the frame, over black sky."""
    gas = noise(SPACE_SIZE, 120, 61, 6)
    fine = noise(SPACE_SIZE, 30, 62, 5)
    gas = ImageChops.add(gas.point(lambda v: v * 0.7), fine.point(lambda v: v * 0.4))
    # The cloud: an irregular body over the upper two thirds, thinning out downwards.
    body = Image.new("L", SPACE_SIZE)
    ImageDraw.Draw(body).ellipse((-40, -120, 470, 330), fill=255)
    body = ImageChops.multiply(body.filter(ImageFilter.GaussianBlur(60)), contrast(noise(SPACE_SIZE, 160, 65, 3), 60, 200))
    gas = ImageChops.multiply(contrast(gas, 70, 210), contrast(body, 20, 200))
    # Dust lanes: the ridges of a second noise, sharp and dark.
    ridge = noise(SPACE_SIZE, 70, 66, 5).point(lambda v: 255 - min(255, abs(v - 128) * 6))
    lanes = contrast(ridge, 140, 255).filter(ImageFilter.GaussianBlur(1.5))
    gas = ImageChops.subtract(gas, lanes.point(lambda v: v * 4 // 5))
    img = ramp(gas, [(0, (0, 0, 0)), (0.3, (26, 5, 2)), (0.6, (96, 24, 10)), (0.85, (170, 70, 36)), (1, (236, 170, 120))])
    img = sharpen(img, 90)
    glow = Image.new("L", SPACE_SIZE)
    ImageDraw.Draw(glow).ellipse((60, 430, 360, 560), fill=110)
    img = screen(img, ramp(glow.filter(ImageFilter.GaussianBlur(30)), [(0, (0, 0, 0)), (1, (150, 110, 60))]))
    img = screen(img, starfield(SPACE_SIZE, 106, 800, tint=(1, 0.9, 0.82)))
    add_glow(img, 250, 150, 1.6, (255, 230, 200))
    add_glow(img, 170, 60, 1.3, (255, 220, 190))
    return img


def space_7():
    """An orange rose of gas around a dark heart."""
    grey = place(source("rosette"), (512, 366), 0.72, 0, SPACE_SIZE, (208, 240)).convert("L")
    img = ramp(grey, [(0, (0, 0, 0)), (0.35, (30, 5, 0)), (0.62, (100, 34, 2)), (0.85, (124, 76, 40)), (1, (130, 128, 116))])
    return screen(sharpen(img, 90), starfield(SPACE_SIZE, 107, 1000, tint=(1, 0.85, 0.7)))


def space_8():
    """A blue and violet nebula, right of centre, fading into black."""
    grey = place(source("dumbbell"), (512, 500), 0.55, 20, SPACE_SIZE, (240, 270)).convert("L")
    fade = Image.new("L", SPACE_SIZE)
    ImageDraw.Draw(fade).ellipse((80, 100, 400, 440), fill=255)
    grey = ImageChops.multiply(grey, fade.filter(ImageFilter.GaussianBlur(28)))
    grey = contrast(grey, 12, 235)
    img = ramp(grey, [(0, (0, 0, 0)), (0.3, (4, 5, 30)), (0.55, (36, 28, 76)), (0.8, (96, 50, 84)), (1, (190, 180, 190))])
    return screen(sharpen(img, 120), starfield(SPACE_SIZE, 108, 800))


SPACE = [space_1, space_2, space_3, space_4, space_5, space_6, space_7, space_8]


def emboss(height, light=(1, 1)):
    """Relief lit from the top left: 128 flat, brighter on slopes facing the light."""
    lit = ImageChops.subtract(height, ImageChops.offset(height, *light), scale=1, offset=128)
    return lit


def space_decor():
    """Dark gunmetal plates in mirrored relief, a dim charter-blue light in the grooves."""
    zone = PLAY_LEFT
    height = Image.new("L", (zone, HEIGHT), 150)
    draw = ImageDraw.Draw(height)
    visible = zone - WALL_W
    mid = visible // 2
    for y0 in range(-96, HEIGHT + 96, 96):
        # Chevron grooves, mirrored around the middle of the visible band.
        for k in (0, 32, 64):
            draw.line((0, y0 + k + 24, mid, y0 + k, visible, y0 + k + 24), fill=40, width=3)
        draw.rectangle((mid - 5, y0 + 40, mid + 5, y0 + 56), fill=230)
        draw.line((0, y0, zone, y0), fill=20, width=2)
    brushed = noise((zone, HEIGHT // 8), 6, 210, 3).resize((zone, HEIGHT), Image.BICUBIC)
    height = ImageChops.add(height.filter(ImageFilter.GaussianBlur(1)), brushed.point(lambda v: v // 10))
    relief = emboss(height)
    tone = ramp(height, [(0, (4, 5, 8)), (0.5, (22, 24, 30)), (1, (40, 43, 52))])
    shade = ramp(relief, [(0, (0, 0, 0)), (0.5, (128, 128, 128)), (1, (255, 255, 255))])
    plate = ImageChops.overlay(tone, shade)
    # Fine grain, like cast metal: the original decor is speckled too.
    grain = contrast(noise((zone, HEIGHT), 1.5, 211, 2), 60, 200)
    plate = ImageChops.overlay(plate, ramp(grain, [(0, (96, 96, 96)), (1, (160, 160, 160))]))
    grooves = height.point(lambda v: 255 if v < 60 else 0).filter(ImageFilter.GaussianBlur(2.5))
    plate = screen(plate, ramp(grooves, [(0, (0, 0, 0)), (1, tuple(c * 3 // 4 for c in CHARTER_BLUE))]))
    return mirror_sides(plate)


def mirror_sides(left):
    img = Image.new("RGB", (WIDTH, HEIGHT))
    img.paste(left, (0, 0))
    img.paste(left.transpose(Image.FLIP_LEFT_RIGHT), (WIDTH - left.width, 0))
    return img


# ---------------------------------------------------------------- arcade

# The original arcade images run under its walls; the new walls are narrower and would show
# them, so the play area alone holds the image, as in Space.
ARCADE_SIZE = SPACE_SIZE


def relief(height, base, strength=1.0):
    """Lights a height map from the top left and tints it: flat areas keep the base colours."""
    lit = emboss(height, (2, 2)).point(lambda v: max(0, min(255, round(128 + (v - 128) * strength))))
    shade = ramp(lit, [(0, (0, 0, 0)), (0.5, (128, 128, 128)), (1, (255, 255, 255))])
    return ImageChops.overlay(base, shade)


def worley(size, cell, seed):
    """Distance to the nearest of jittered grid points, 0..255 over one cell."""
    rng = random.Random(seed)
    w, h = size
    gw, gh = w // cell + 2, h // cell + 2
    pts = [[(i * cell + rng.uniform(0, cell), j * cell + rng.uniform(0, cell)) for i in range(gw)] for j in range(gh)]
    out = []
    for y in range(h):
        j = y // cell
        for x in range(w):
            i = x // cell
            best = cell * 2.0
            for jj in range(max(0, j - 1), min(gh, j + 2)):
                row = pts[jj]
                for ii in range(max(0, i - 1), min(gw, i + 2)):
                    px, py = row[ii]
                    d = math.hypot(x - px, y - py)
                    if d < best:
                        best = d
            out.append(min(255, round(best * 255 / cell)))
    img = Image.new("L", size)
    img.putdata(out)
    return img


def streaks(size, seed, count, angle, length, tint, bright=(40, 140)):
    """Thin straight scratches at one angle, each of its own brightness."""
    rng = random.Random(seed)
    w, h = size
    img = Image.new("RGB", size)
    draw = ImageDraw.Draw(img)
    dx, dy = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    for _ in range(count):
        x, y = rng.uniform(-40, w + 40), rng.uniform(-40, h + 40)
        n = rng.uniform(*length)
        v = rng.randint(*bright)
        draw.line((x, y, x + dx * n, y + dy * n), fill=tuple(round(v * t) for t in tint))
    return img


def arcade_1():
    """Wine red smoke over overlapping bubbles, dark centres and lit rims."""
    rng = random.Random(401)
    height = Image.new("L", (ARCADE_SIZE[0] * SS, ARCADE_SIZE[1] * SS), 90)
    draw = ImageDraw.Draw(height)
    for _ in range(46):
        r = rng.uniform(28, 70) * SS
        x, y = rng.uniform(0, ARCADE_SIZE[0]) * SS, rng.uniform(0, ARCADE_SIZE[1]) * SS
        for k in range(12, 0, -1):
            draw.ellipse((x - r * k / 12, y - r * k / 12, x + r * k / 12, y + r * k / 12), fill=round(40 + 110 * (k / 12) ** 3))
    height = height.resize(ARCADE_SIZE, Image.LANCZOS)
    smoke = contrast(noise(ARCADE_SIZE, 90, 402, 6), 70, 210)
    tone = ramp(ImageChops.add(height.point(lambda v: v // 2), smoke.point(lambda v: v // 2)),
                [(0, (0, 0, 0)), (0.4, (22, 0, 6)), (0.7, (70, 4, 22)), (1, (130, 20, 56))])
    return sharpen(relief(height, tone, 1.4), 60)


def arcade_2():
    """Green leaves of light on black, finely grained."""
    blobs = contrast(noise(ARCADE_SIZE, 42, 411, 6), 116, 196)
    grain = contrast(noise(ARCADE_SIZE, 2.5, 412, 2), 40, 220)
    leaves = ImageChops.multiply(blobs, grain.point(lambda v: 90 + v * 165 // 255))
    tone = ramp(leaves, [(0, (0, 0, 0)), (0.5, (3, 24, 3)), (0.85, (8, 62, 10)), (1, (30, 104, 30))])
    return relief(leaves, tone, 0.8)


def arcade_3():
    """A coarse canvas weave stained with violet and rust."""
    w, h = ARCADE_SIZE
    weave = Image.new("L", ARCADE_SIZE)
    weave.putdata(
        [
            round(128 + 60 * (math.sin(x * math.pi / 2) if (x // 4 + y // 4) % 2 else math.sin(y * math.pi / 2)))
            for y in range(h)
            for x in range(w)
        ]
    )
    stain = noise(ARCADE_SIZE, 110, 421, 6)
    light = contrast(noise(ARCADE_SIZE, 60, 422, 5), 60, 200)
    violet = ramp(light, [(0, (1, 0, 2)), (0.6, (26, 18, 34)), (1, (84, 64, 90))])
    rust = ramp(light, [(0, (2, 1, 0)), (0.6, (40, 18, 4)), (1, (100, 58, 16))])
    tone = Image.composite(rust, violet, contrast(stain, 110, 150))
    return relief(weave, tone, 0.9)


def arcade_4():
    """Deep navy, barely moving."""
    height = noise(ARCADE_SIZE, 40, 431, 5)
    tone = ramp(contrast(noise(ARCADE_SIZE, 160, 432, 3), 60, 200), [(0, (0, 3, 34)), (1, (2, 10, 56))])
    return relief(height, tone, 0.5)


def arcade_5():
    """Red relief tiles of interlaced rings, swept by diagonal streaks."""
    tile = 60
    w, h = ARCADE_SIZE[0] * SS, ARCADE_SIZE[1] * SS
    height = Image.new("L", (w, h), 60)
    draw = ImageDraw.Draw(height)
    t = tile * SS
    for ty in range(-1, h // t + 2):
        for tx in range(-1, w // t + 2):
            cx, cy = tx * t + (t // 2 if ty % 2 else 0), ty * t
            for k in range(9, 0, -1):
                r = t * 0.42 * k / 9
                draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=round(80 + 150 * k / 9), width=3 * SS)
    height = height.resize(ARCADE_SIZE, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))
    tone = ramp(height, [(0, (4, 0, 0)), (0.5, (28, 0, 2)), (1, (72, 2, 16))])
    img = relief(height, tone, 0.8)
    sweep = streaks(ARCADE_SIZE, 501, 260, 35, (60, 220), (0.45, 0, 0.08), (20, 70))
    return screen(img, sweep.filter(ImageFilter.GaussianBlur(0.6)))


def arcade_6():
    """Green scratches, like rain on glass."""
    base = ramp(contrast(noise(ARCADE_SIZE, 120, 461, 4), 60, 200), [(0, (0, 14, 0)), (1, (0, 34, 2))])
    lines = streaks(ARCADE_SIZE, 462, 2600, 74, (10, 40), (0.05, 0.75, 0.08), (20, 120))
    img = screen(base, lines)
    height = lines.convert("L")
    return relief(height, img, 1.2)


def arcade_7():
    """Clusters of dark red cells on black."""
    cells = worley(ARCADE_SIZE, 13, 471)
    rim = contrast(cells, 120, 255)
    clusters = contrast(noise(ARCADE_SIZE, 110, 472, 5), 130, 190)
    body = ImageChops.multiply(ImageChops.invert(rim), clusters)
    tone = ramp(body, [(0, (0, 0, 0)), (0.5, (20, 0, 0)), (0.85, (64, 2, 0)), (1, (110, 10, 4))])
    return relief(ImageChops.invert(cells), tone, 0.9)


def arcade_8():
    """A violet labyrinth in relief: rounded tiles, each turned at random."""
    rng = random.Random(481)
    t = 24 * SS
    w, h = ARCADE_SIZE[0] * SS, ARCADE_SIZE[1] * SS
    height = Image.new("L", (w, h), 70)
    draw = ImageDraw.Draw(height)
    for ty in range(h // t + 1):
        for tx in range(w // t + 1):
            x, y = tx * t, ty * t
            # Truchet tile: two quarter rings joining the middles of its sides.
            if rng.random() < 0.5:
                arcs = ((x, y, 0, 90), (x + t, y + t, 180, 270))
            else:
                arcs = ((x + t, y, 90, 180), (x, y + t, 270, 360))
            for cx, cy, a0, a1 in arcs:
                for k, v in ((7 * SS, 150), (5 * SS, 210), (3 * SS, 240)):
                    r0, r1 = t / 2 - k / 2, t / 2 + k / 2
                    draw.arc((cx - r1, cy - r1, cx + r1, cy + r1), a0, a1, fill=v, width=round(r1 - r0))
    height = height.resize(ARCADE_SIZE, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
    tone = ramp(height, [(0, (4, 0, 8)), (0.5, (16, 0, 28)), (1, (46, 12, 68))])
    return relief(height, tone, 0.8)


ARCADE = [arcade_1, arcade_2, arcade_3, arcade_4, arcade_5, arcade_6, arcade_7, arcade_8]


# ---------------------------------------------------------------- walls

# WALL_W x WALL_H of packages/game/src/render/atlas.ts, tiled 5 times on each side.
WALL_W, WALL_H = 42, 96
WALL_OUT = ROOT / "packages" / "game" / "src" / "assets" / "walls"
# Width of the drawing in the tile: it ends on the play area, at the tile's right edge.
WALL_DRAWN_W = 37


# Drawings of the left wall, one per world (see CREDITS.md): frozen pipes for Space, plasma
# pipes for Arcade, a living pipe for Limbes. They tile vertically and have an alpha channel.
WALL_WORLDS = ("space", "arcade", "limbes")


def wall_left(world):
    """The drawing reduced to a tile, its right edge against the play area."""
    src = Image.open(SOURCES / f"wall_{world}.png").convert("RGBA")
    # Faint alpha around the drawing would leave a haze on the decor.
    alpha = src.split()[3].point(lambda v: 0 if v < 40 else v)
    src.putalpha(alpha)
    x0, _, x1, _ = alpha.point(lambda v: 255 if v > 128 else 0).getbbox()
    reduced = src.crop((x0, 0, x1, src.height)).resize((WALL_DRAWN_W, WALL_H), Image.LANCZOS)
    rgb = sharpen(reduced.convert("RGB"), 60)
    reduced = Image.merge("RGBA", (*rgb.split(), reduced.split()[3]))
    # A soft right edge would stop the solid pipe short of the play area, the decor showing
    # between them: its last solid column goes one pixel from the edge, as in Space and Arcade.
    a = reduced.split()[3]
    solid = [x for x in range(reduced.width) if a.crop((x, 0, x + 1, WALL_H)).getextrema()[0] > 128]
    tile = Image.new("RGBA", (WALL_W, WALL_H))
    tile.paste(reduced, (WALL_W - 2 - solid[-1], 0))
    return tile


# ---------------------------------------------------------------- output


def luminance(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def screen_colours(centre):
    """The 16 colours of the screen palette: black, the 14 main colours darkest first, black.
    Index 3, the only low index the sprites show (§3.5), stays dark as in the original."""
    q = centre.quantize(COLOURS - 2, method=Image.MEDIANCUT)
    pal = q.getpalette()[: (COLOURS - 2) * 3]
    colours = sorted((tuple(pal[i * 3 : i * 3 + 3]) for i in range(COLOURS - 2)), key=luminance)
    return [(0, 0, 0)] + colours + [(0, 0, 0)]


def compose(centre, decor):
    out = decor.copy()
    out.paste(centre, (PLAY_LEFT, 0))
    return out, screen_colours(centre)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    WALL_OUT.mkdir(parents=True, exist_ok=True)
    for world in WALL_WORLDS:
        left = wall_left(world)
        left.save(WALL_OUT / f"{world}_left.png", optimize=True)
        left.transpose(Image.FLIP_LEFT_RIGHT).save(WALL_OUT / f"{world}_right.png", optimize=True)
    colours = {}
    # Both worlds share the decor: the website gives them one look, as their walls differ.
    decor = space_decor()
    for world, makers in (("space", SPACE), ("arcade", ARCADE)):
        for i, make in enumerate(makers, 1):
            image, colours[f"{world}_{i}"] = compose(make(), decor)
            image.save(OUT / f"{world}_{i}.png", optimize=True)
    path = OUT / "colors.json"
    old = json.loads(path.read_text()) if path.exists() else {}
    old.update({k: [list(c) for c in v] for k, v in colours.items()})
    path.write_text(json.dumps(old, separators=(",", ":")) + "\n", newline="\n")


if __name__ == "__main__":
    main()
