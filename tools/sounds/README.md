# Free sound effects, kept aside

Replacements for the 17 sound effects of the asset pack, validated by ear on 2026-12-05 but **not used**: the website keeps the original sounds, which carry the game's identity. They are here for the day the sounds must change.

`make_sounds.py` writes them to `packages/game/src/assets/sounds/`, 8-bit mono at the mixer rate (`SOUND_RATE`), each brought to the RMS of the original it replaces:

```bash
tools/.venv/Scripts/python.exe tools/sounds/make_sounds.py
```

To use them, load them through the `freeArt` switch the way `data/assets.ts` loads the free backgrounds (`import.meta.glob`), add a Vitest test that every `SOUND_NAMES` entry has a file `parseWav` accepts, and move the credits below into `CREDITS.md`.

## Credits

Every sound is synthesized by `make_sounds.py`, except `death`:

| File | Source | Author | Licence |
|---|---|---|---|
| `death.wav` | [Evil Laugh](https://opengameart.org/content/evil-laugh) (`sources/laugh-evil-1.ogg`) | AntumDeluge | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

`sources/laugh-evil-1.wav` is that OGG decoded by a browser (Web Audio) to 16-bit mono at the mixer rate, since the project has no Vorbis decoder; the script cuts it at 2.25 s.
