# Credits

## Original game (1999)

Members of the Eclipse demomaker team:

- Rez (Christophe Résigné): music
- Profil (Frédéric Box): graphics
- Hacker Croll (Marc Radermacher): code (Brick Blaster and WinEOS)
- Light Show (Régis Vidal): code (WinEOS)

Game company: Carapace (Softplace). Publisher: Média Pocket.

The sections below list the free assets of the browser version: everything there ships with it and is versioned in `packages/game/src/assets/`. The Eclipse assets are not in this repository.

## Backgrounds of Space and Arcade, website only

The website shows its own world backgrounds and walls; the downloadable game keeps the original ones. `tools/backgrounds/make_backgrounds.py` writes them, from the sources in `tools/backgrounds/sources/`. Every photo is cropped, recoloured and framed by the side decor.

| Background | Content | Source | Author | Licence |
|---|---|---|---|---|
| `space_1` | Saturn, computed | none | | |
| `space_2` | Andromeda galaxy | [Andromeda Galaxy (with h-alpha)](https://commons.wikimedia.org/wiki/File:Andromeda_Galaxy_(with_h-alpha).jpg) | Adam Evans | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `space_3` | Jupiter | [Jupiter and its shrunken Great Red Spot](https://commons.wikimedia.org/wiki/File:Jupiter_and_its_shrunken_Great_Red_Spot.jpg) | NASA, ESA, A. Simon (Goddard Space Flight Center) | Public domain |
| `space_4` | Earth | [The Blue Marble (remastered)](https://commons.wikimedia.org/wiki/File:The_Blue_Marble_(remastered).jpg) | NASA, Apollo 17 crew | Public domain |
| `space_5` | Pleiades, computed from the positions and magnitudes of the cluster's stars | none | | |
| `space_6` | Emission nebula, computed | none | | |
| `space_7` | Rosette nebula | [NGC 2237, Rosette mosaic](https://commons.wikimedia.org/wiki/File:NGC-2237-deography-valentinesday-2018-HaRGB-Rosette-Mosaic.jpg) | Dylan O'Donnell | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `space_8` | Dumbbell nebula | [M27 - Dumbbell Nebula](https://commons.wikimedia.org/wiki/File:M27_-_Dumbbell_Nebula.jpg) | ESO | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `arcade_1` to `arcade_8` | Textures, computed | none | | |

The side decor, shared by both worlds and by Limbes, is computed too. The walls (`packages/game/src/assets/walls/`) were made for this project with an image generator: `wall_space.png` (frozen pipes), `wall_arcade.png` (plasma pipes) and `wall_limbes.png` (living pipes).

## In-game font, website only

The score, the level and the messages of the game are drawn with a font made for this project by `tools/font/make_font.py`, one colour per world (`packages/game/src/assets/fonts/`). It comes from no other work. The downloadable game keeps the original font.

## Backgrounds of Limbes

`limbes_1` to `limbes_8` are hydrogen orbitals computed by `tools/limbes/make_backgrounds.py`, framed by the side decor of the website's Space and Arcade backgrounds. They come from no other work.

## Music of Limbes

The modules are unchanged. The game changes module every 3 levels.

| File | Module | Author | Licence |
|---|---|---|---|
| `8bit_castle.mod` | [8-bit Castle](https://modarchive.org/index.php?request=view_by_moduleid&query=195782) | JAM | Public Domain, as stated by The Mod Archive |
| `dog39.mod` | [dog39](https://modarchive.org/index.php?request=view_by_moduleid&query=189675) | Songerson | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `stars_4ch.mod` | [Stars (4ch. version)](https://modarchive.org/index.php?request=view_by_moduleid&query=201917) | cs127 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

The text of `stars_4ch.mod` credits its Synth1 samples to Saga Musix. It also lists a sample from GM.DLS and one of unknown origin (`snare04`): the licence of the module may not cover these two.
