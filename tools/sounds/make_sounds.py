"""Synthesizes the website's own sound effects into packages/game/src/assets/sounds.

Standard library only. Each sound keeps the length and the role of the original one it
replaces, and is brought to the RMS measured on that original so the mix stays balanced.
Run from the repository root: tools/.venv/Scripts/python.exe tools/sounds/make_sounds.py
"""

import array
import math
import random
import wave
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "packages/game/src/assets/sounds"
SOURCES = Path(__file__).resolve().parent / "sources"

# The game plays every sound at the mixer rate, whatever the header says (audio/rules.ts).
RATE = 0x369DE4 / 0x10F
HEADER_RATE = round(RATE)
NYQUIST = RATE / 2

# RMS of the original sounds, in 8-bit steps around 128.
TARGET_RMS = {
    "optionon": 27.5,
    "telepod": 18.3,
    "newlife": 22.5,
    "small": 35.5,
    "large": 32.6,
    "next": 17.1,
    "death": 28.3,
    "shoot": 23.8,
    "endopt": 20.0,
    "night": 31.9,
    "restart": 17.9,
    "speedup": 22.8,
    "monstoff": 36.4,
    "wall": 31.9,
    "bounce": 61.9,
    "pertebal": 38.2,
    "boom": 29.7,
}


# Building blocks. Functions of time take t from 0 to 1 over the part they shape.


def count(seconds):
    return int(seconds * RATE)


def square(phase, duty=0.5):
    return 1.0 if phase % 1.0 < duty else -1.0


def sine(phase):
    return math.sin(2 * math.pi * phase)


def pulse(duty):
    return lambda p: square(p, duty)


def tone(seconds, freq, shape=square, env=lambda t: 1.0):
    n = count(seconds)
    out, phase = [], 0.0
    for i in range(n):
        t = i / n
        phase += freq(t) / RATE
        out.append(shape(phase) * env(t))
    return out


def additive(seconds, freq, partials, env=lambda t: 1.0):
    """partials: (frequency ratio, amplitude, decay per second); those past Nyquist are dropped."""
    n = count(seconds)
    phases = [0.0] * len(partials)
    out = []
    for i in range(n):
        t = i / n
        f = freq(t)
        s = 0.0
        for k, (ratio, amp, rate) in enumerate(partials):
            fk = f * ratio
            phases[k] += fk / RATE
            if fk < NYQUIST:
                s += amp * math.exp(-rate * i / RATE) * math.sin(2 * math.pi * phases[k])
        out.append(s * env(t))
    return out


def white(seconds, seed):
    rng = random.Random(seed)
    return [rng.uniform(-1, 1) for _ in range(count(seconds))]


def svf(samples, cutoff, q, mode="band"):
    """Chamberlin state-variable filter, cutoff in Hz as a function of time."""
    n = len(samples)
    low = band = 0.0
    out = []
    for i, x in enumerate(samples):
        f = 2 * math.sin(math.pi * min(cutoff(i / n), RATE / 6) / RATE)
        low += f * band
        high = x - low - band / q
        band += f * high
        out.append(band if mode == "band" else low)
    return out


def noise(seconds, seed, cutoff, env=lambda t: 1.0):
    """White noise through a one-pole low-pass."""
    rng = random.Random(seed)
    n = count(seconds)
    out, y = [], 0.0
    for i in range(n):
        t = i / n
        a = 1 - math.exp(-2 * math.pi * cutoff(t) / RATE)
        y += a * (rng.uniform(-1, 1) - y)
        out.append(y * env(t))
    return out


def shaped(samples, env):
    n = len(samples)
    return [s * env(i / n) for i, s in enumerate(samples)]


def scale(samples, gain):
    return [s * gain for s in samples]


def normalized(samples):
    peak = max(abs(s) for s in samples) or 1.0
    return [s / peak for s in samples]


def mix(*parts):
    n = max(len(p) for p in parts)
    return [sum(p[i] for p in parts if i < len(p)) for i in range(n)]


def at(seconds, samples):
    return [0.0] * count(seconds) + samples


def concat(*parts):
    return [s for p in parts for s in p]


def silence(seconds):
    return [0.0] * count(seconds)


def fit(samples, seconds):
    """Cuts or pads to the length, with a short fade so a cut never clicks."""
    n = count(seconds)
    out = (samples + [0.0] * n)[:n]
    fade = min(n, count(0.01))
    for i in range(fade):
        out[n - 1 - i] *= i / fade
    return out


def echo(samples, delay, feedback, cutoff, seconds):
    """Feedback delay whose repeats grow duller, for a sound that goes away."""
    out = fit(samples, seconds)
    d = count(delay)
    a = 1 - math.exp(-2 * math.pi * cutoff / RATE)
    y = 0.0
    for i in range(d, len(out)):
        y += a * (out[i - d] - y)
        out[i] += feedback * y
    return out


def glide(a, b):
    """Exponential frequency glide, which the ear hears as even."""
    return lambda t: a * (b / a) ** t


def const(f):
    return lambda t: f


def decay(rate):
    return lambda t: math.exp(-rate * t)


def attack_decay(peak, rate):
    return lambda t: t / peak if t < peak else math.exp(-rate * (t - peak))


def semitones(base, steps):
    return base * 2 ** (steps / 12)


# The sounds.


def optionon():
    """A suction cup: a short wet squeak, then the low plop of the cup letting go."""
    squeak = svf(white(0.15, 11), glide(500, 2200), 7)
    squeak = shaped(normalized(squeak), lambda t: (t / 0.7) ** 2 if t < 0.7 else math.exp(-14 * (t - 0.7)))
    plop = tone(0.15, glide(110, 340), sine, lambda t: min(1.0, t / 0.6))
    wet = svf(white(0.15, 12), glide(250, 700), 3, "low")
    wet = shaped(normalized(wet), lambda t: min(1.0, t / 0.6))
    return fit(concat(squeak, scale(mix(plop, scale(wet, 0.5)), 0.6)), 0.30)


def telepod():
    """An arrow's whistle recorded like a passing race car: louder and higher, then lower."""
    passing = 0.42
    doppler = lambda t: 1 + 0.22 * math.tanh(-(t - passing) / 0.08)
    near = lambda t: min(1.0, t / 0.15) * min(1.0, (1 - t) / 0.2) / math.sqrt(((t - passing) / 0.12) ** 2 + 0.08)
    engine = additive(0.56, lambda t: 430 * doppler(t), [(k, 1 / k, 0) for k in range(1, 10)])
    whistle = svf(white(0.56, 13), lambda t: 3100 * doppler(t), 4)
    return shaped(mix(scale(normalized(engine), 0.35), normalized(whistle)), near)


def brass(seconds, freq, env, vibrato_from=0.25):
    """Harmonics that open up with the loudness, as a brass player blows harder."""
    def wavy(t):
        depth = 0.012 * max(0.0, (t - vibrato_from) / (1 - vibrato_from))
        return freq * (1 + depth * math.sin(2 * math.pi * 5.5 * t * seconds))

    n = count(seconds)
    phase = 0.0
    out = []
    for i in range(n):
        t = i / n
        e = env(t)
        f = wavy(t)
        phase += f / RATE
        s = 0.0
        k = 1
        while k * f < NYQUIST and k <= 12:
            s += e ** (1 + 0.3 * (k - 1)) / k * math.sin(2 * math.pi * k * phase)
            k += 1
        out.append(s)
    return out


def newlife():
    """A short victorious brass fanfare: three quick notes, then a held major chord."""
    quick = lambda t: min(1.0, t / 0.15) * (0.9 if t < 0.8 else 0.9 * (1 - t) / 0.2)
    run = concat(*(brass(0.08, f, quick) for f in (392, 523, 659)))
    swell = lambda t: min(1.0, t / 0.05) * math.exp(-2.6 * max(0.0, t - 0.15))
    chord = mix(*(brass(1.39, f, swell) for f in (523, 659, 784, 1047)))
    return concat(run, scale(chord, 0.6))


def pluck(freq, seconds=0.8):
    """A harp string: soft upper harmonics that die faster than the fundamental."""
    partials = [(k, 1 / k**1.3, 3 + 2.5 * k) for k in range(1, 6)]
    env = lambda t: min(1.0, t * seconds / 0.002)
    return additive(seconds, const(freq), partials, env)


def next_level():
    """A harp glissando along a winding line, rising to the top and left to ring."""
    pentatonic = [0, 2, 4, 7, 9]
    notes, step = 27, 0.034
    out = []
    for i in range(notes):
        x = i / (notes - 1)
        path = 30 * x + 3.5 * math.sin(2 * math.pi * 1.6 * x)
        octave, rest = divmod(round(path), 12)
        degree = max(d for d in pentatonic if d <= rest)
        f = semitones(300, 12 * octave + degree)
        loud = 0.5 + 0.5 * math.sin(math.pi * min(1.0, x * 1.2))
        out = mix(out or [0.0], at(i * step, scale(pluck(f), loud)))
    return fit(out, 1.68)


def death():
    """A mocking laugh. Not synthesized: laugh-evil-1.ogg (CREDITS.md), decoded by a browser
    to 16-bit mono at the mixer rate, then cut where the laugh has died away."""
    with wave.open(str(SOURCES / "laugh-evil-1.wav")) as w:
        samples = array.array("h", w.readframes(w.getnframes()))
    return fit([s / 32768 for s in samples], 2.25)


def shoot():
    """A rather high laser shot that stretches out into the distance and falls."""
    wobble = lambda t: glide(4200, 140)(t) * (1 + 0.04 * math.sin(2 * math.pi * 40 * t * 0.5))
    hold = lambda t: 1.0 if t < 0.7 else (1 - t) / 0.3
    core = additive(0.5, wobble, [(1, 1, 0), (2, 0.35, 0), (3, 0.2, 0)], hold)
    return echo(core, 0.07, 0.5, 1500, 0.68)


def night():
    """A whip crack, deeper: the swish, the crack, then the ring of the air."""
    swish = svf(white(0.07, 14), glide(600, 3000), 2)
    swish = shaped(normalized(swish), lambda t: 0.4 * t * t)
    crack = shaped(white(0.006, 15), decay(4))
    body = tone(0.25, glide(180, 60), sine, decay(5))
    ring = svf(white(0.47, 16), const(1300), 4)
    ring = shaped(normalized(ring), decay(7))
    hit = mix(crack, scale(body, 0.8), scale(ring, 0.6))
    return fit(concat(swish, hit), 0.54)


def restart():
    """A starting beep that swells and climbs a little before it holds."""
    def climb(t):
        x = min(1.0, t / 0.4)
        smooth = x * x * (3 - 2 * x)
        return 420 * 4**smooth * (1 + 0.006 * math.sin(2 * math.pi * 6 * t * 0.82))

    env = lambda t: min(1.0, t / 0.15) * math.exp(-3 * max(0.0, t - 0.4))
    return additive(0.82, climb, [(1, 1, 0), (2, 0.35, 0), (3, 0.1, 0)], env)


def speedup():
    """A very high, fat buzzer: narrow pulses through a resonance."""
    buzz = mix(tone(0.85, const(160), pulse(0.08)), tone(0.85, const(167), pulse(0.08)))
    bright = svf(buzz, const(2500), 3)
    env = lambda t: min(1.0, t / 0.15) * math.exp(-5 * max(0.0, t - 0.4))
    return shaped(mix(normalized(bright), scale(normalized(buzz), 0.25)), env)


def blast(seconds, seed, cutoff_from, cutoff_to, rate):
    """Low rumble with a deep thump under a short crack."""
    rumble = svf(white(seconds, seed), glide(cutoff_from, cutoff_to), 1, "low")
    rumble = shaped(normalized(rumble), decay(rate))
    thump = tone(seconds, glide(95, 38), sine, decay(rate * 1.4))
    crack = shaped(white(0.01, seed + 1), decay(5))
    return mix(rumble, scale(thump, 0.8), crack)


def monstoff():
    """A heavy video game grenade: a blast, a second burst, then the debris settling."""
    first = blast(1.04, 21, 1800, 180, 4)
    second = scale(blast(0.75, 23, 1200, 150, 6), 0.8)
    rng = random.Random(25)
    debris = svf(white(1.04, 26), const(800), 1)
    debris = [s * (1.0 if rng.random() < 0.12 else 0.2) for s in debris]
    debris = shaped(normalized(debris), lambda t: 0.25 * math.exp(-3 * t))
    return fit(mix(first, at(0.29, second), debris), 1.04)


def wall():
    """The paddle hitting the ball: a knock between wood and lead."""
    modes = [(284 / 284, 1.0, 40), (439 / 284, 0.8, 55), (722 / 284, 0.5, 70), (825 / 284, 0.6, 80)]
    body = additive(0.075, const(284), modes)
    click = shaped(white(0.003, 31), decay(3))
    return mix(normalized(body), scale(click, 0.5))


def bounce():
    """A drop falling into water: a pure plok whose pitch jumps up."""
    rise = lambda t: 330 + 150 * (1 - math.exp(-6 * t))
    env = lambda t: min(1.0, t / 0.04) * (1.0 if t < 0.7 else (1 - t) / 0.3)
    return additive(0.078, rise, [(1, 1, 0), (2, 0.12, 0)], env)


def pertebal():
    """A bubble bursting: a dry click and a quick bright ring."""
    click = shaped(white(0.004, 41), decay(3))
    chirp = tone(0.15, glide(1350, 1650), sine, decay(4))
    fizz = svf(white(0.15, 42), const(1500), 5)
    fizz = shaped(normalized(fizz), decay(5))
    return mix(click, scale(chirp, 0.7), scale(fizz, 0.5))


def chime(seconds, freq):
    """A small high bell: inharmonic partials, slow to die."""
    partials = [(1, 1.0, 5), (2.76, 0.4, 8), (5.4, 0.2, 12)]
    return additive(seconds, const(freq), partials, lambda t: min(1.0, t * seconds / 0.002))


def boom():
    """A big explosion, then a few chimes glittering as it dies away."""
    rng = random.Random(51)
    swell = lambda t: (t / 0.14) if t < 0.14 else math.exp(-3.5 * (t - 0.14))
    rumble = svf(white(2.92, 52), glide(3000, 150), 1, "low")
    rumble = shaped(normalized(rumble), swell)
    thump = at(0.35, tone(2.5, glide(110, 35), sine, decay(5)))
    crack = shaped(white(0.012, 53), decay(5))
    glitter = []
    for _ in range(9):
        start = rng.uniform(1.1, 2.4)
        f = rng.uniform(3000, 6200)
        glitter = mix(glitter or [0.0], at(start, scale(chime(0.5, f), rng.uniform(0.08, 0.16))))
    return fit(mix(rumble, scale(thump, 0.8), crack, glitter), 2.92)


# Validated as they are: the small and large paddles and the end of a bonus.


def small():
    return tone(0.51, glide(1300, 330), square, lambda t: 0.3 + 0.7 * t * (1 - t**8))


def large():
    return tone(0.64, glide(330, 1300), square, lambda t: (1 - t) ** 1.5)


def endopt():
    beep = lambda f: tone(0.2, const(f), square, lambda t: 1.0 if t < 0.8 else (1 - t) * 5)
    return concat(beep(1760), silence(0.14), beep(1319))


SOUNDS = {
    "optionon": optionon,
    "telepod": telepod,
    "newlife": newlife,
    "small": small,
    "large": large,
    "next": next_level,
    "death": death,
    "shoot": shoot,
    "endopt": endopt,
    "night": night,
    "restart": restart,
    "speedup": speedup,
    "monstoff": monstoff,
    "wall": wall,
    "bounce": bounce,
    "pertebal": pertebal,
    "boom": boom,
}


def to_bytes(samples, target_rms):
    rms = math.sqrt(sum(s * s for s in samples) / len(samples))
    gain = target_rms / rms
    return bytes(max(0, min(255, round(128 + s * gain))) for s in samples)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, make in SOUNDS.items():
        with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(1)
            w.setframerate(HEADER_RATE)
            w.writeframes(to_bytes(make(), TARGET_RMS[name]))
        print(name)


if __name__ == "__main__":
    main()
