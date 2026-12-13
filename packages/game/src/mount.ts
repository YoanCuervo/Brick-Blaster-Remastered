import { type AudioOutput, GameAudio, SILENT_AUDIO } from "./audio/audio";
import {
  CREDITS_MUSIC,
  MENU_MUSIC,
  type MusicName,
  SCORES_MUSIC,
  musicFadeTicks,
  worldMusic,
} from "./audio/rules";
import { type LoopCallbacks, TICK_RATE, startLoop } from "./core/loop";
import { Rng } from "./core/rng";
import { type Assets, loadAssets, loadEndFilm } from "./data/assets";
import { Difficulty, type GameConfig, forDifficulty } from "./data/config";
import { englishTexts } from "./data/englishTexts";
import type { FlcFile } from "./data/flc";
import {
  MENU_FONT,
  MENU_INDEX_MASK,
  ORIGINAL_WORLDS,
  SHEET_FLASH_MASK,
  SHEET_LOW_MASK,
  WORLDS,
  WORLD_SKIN,
  type World,
  backgroundImage,
  fontImage,
  freeArtDim,
  freeArtWalls,
  worldImage,
} from "./data/images";
import { LEVEL_COLS, WORLD_LEVELS } from "./data/levels";
import { paletteColor } from "./data/palette";
import { type Ball, BallState } from "./game/ball";
import { CAPSULE_DY, CapsuleState } from "./game/bonus";
import { GRID_CELLS, cellSprite } from "./game/bricks";
import { Game, type PaddleAnim, type Partner, webConfig } from "./game/game";
import { SPARE_LIFE_POINTS } from "./game/score";
import { MONSTER_PITCH } from "./game/monsters";
import { PADDLE_H, type Paddle, clampPaddleX } from "./game/paddle";
import {
  type GameDriver,
  type GameEnd,
  GameRecorder,
  type ReplayLog,
  type ReplaySetup,
  replay,
} from "./game/replay";
import type { ShotSystem } from "./game/shots";
import { FireLatch } from "./input/fire";
import { KeyState, KeyboardPaddle, fireOwner, keyboardSpeed } from "./input/keyboard";
import { MouseAccumulator, bindPointerLock, lockPointer } from "./input/mouse";
import { BRICK_H, BRICK_W, capsuleSprite, drawSprite, spriteAt } from "./render/atlas";
import { BitmapFont, GLYPH_W } from "./render/font";
import { applyFade } from "./render/fade";
import { IconFlasher } from "./render/flash";
import { BONUS_ICON_POS, drawHud } from "./render/hud";
import { MenuRenderer } from "./render/menu";
import { type Walls, drawPlayfield } from "./render/playfield";
import {
  FilmRenderer,
  black,
  drawFinal,
  drawNotice,
  drawScores,
  drawSlide,
} from "./render/screens";
import { SheetRecolorer } from "./render/recolor";
import { WideView } from "./render/demoSides";
import { SCREEN_HEIGHT, SCREEN_WIDTH, Screen } from "./render/screen";
import { ACTIVE_SKIN, type PlayerSkin, skinnedCapsule, skinnedFrame } from "./render/skin";
import { ENDING_STEPS, Film, playsEndFilm } from "./ui/film";
import { FinalScreen } from "./ui/final";
import { type StopReason, leaveTarget } from "./ui/leave";
import { type Arrow, Menu, type MenuEvent, withLimbesLabel } from "./ui/menu";
import {
  type ScoreTableId,
  ScoresScreen,
  type ServerScoreRow,
  loadScores,
  saveScores,
  scoresKey,
  serverTable,
  tableTitle,
} from "./ui/scores";
import {
  type KeptSettings,
  type Settings,
  adoptSettings,
  browserStorage,
  loadSettings,
  saveSettings,
} from "./ui/settings";
import { NOTICE_BLOCKS, NOTICE_BLOCKS_EN, Notice } from "./ui/notice";
import { BOOT_SLIDES, CREDITS_LAST_ORDER, CREDITS_SLIDES, Slideshow } from "./ui/slideshow";
import { Transition, quitVolume } from "./ui/transition";

export type { Difficulty } from "./data/config";
export type { World } from "./data/images";
export type { KeptSettings, Settings } from "./ui/settings";
export type { StopReason } from "./ui/leave";
export type { ServerScoreRow } from "./ui/scores";

/** A game that ended, with what the server needs to replay it. */
export interface GameEndReport {
  /** "left": Esc during the game. */
  kind: GameEnd["kind"] | "left";
  world: World;
  difficulty: Difficulty;
  score: number;
  level: number;
  /** Null for a coop game, which is never recorded. */
  log: ReplayLog | null;
}

export interface MountOptions {
  /** Stops the game and removes everything it set up, when aborted. */
  signal?: AbortSignal;
  /** Starts this game at once, without the slides or the menu. */
  start?: { world: World; difficulty: Difficulty };
  /**
   * With `start`: the screen stays black until `GameHandle.begin()`, so the page can offer its
   * settings first. begin() must run in a click or a key press: it locks the mouse.
   */
  waitForBegin?: boolean;
  /**
   * False, with `start`: the engine never shows its menu. Where it would go back to it (a refused
   * seed, Esc, the end of the world), it stops on a black screen, calls `onStop`, and
   * `GameHandle.begin()` starts the same game again. The images only the menu leads to (its
   * screen, the slides, the credits) are then not loaded. True by default.
   */
  menu?: boolean;
  /** Called once the game stopped on a black screen, with `menu: false`. */
  onStop?: (reason: StopReason) => void;
  /**
   * "window": the canvas takes the largest integer scale the window allows.
   * "host": the page sizes the canvas itself, by CSS.
   */
  fit?: "window" | "host";
  /** What the F key puts in fullscreen; the whole document by default. */
  fullscreenTarget?: HTMLElement;
  /** Called at each game over, at the end of the last level and when a game is left with Esc. */
  onGameEnd?: (report: GameEndReport) => void;
  /**
   * The seed of each solo game, from the website's server. With it, a game over no longer goes
   * on in the same engine: the next game is a new one with a seed of its own (docs/cadrage.md,
   * Stack V2). A rejection goes back to the menu, or stops with `menu: false`. Without it, the
   * engine draws its own seeds.
   */
  newSeed?: (game: { world: World; difficulty: Difficulty }) => Promise<number>;
  /**
   * The player's settings kept by the website's account. They are copied into localStorage
   * before the game reads it; a rejection keeps localStorage's. Without it, localStorage only.
   */
  loadSettings?: () => Promise<KeptSettings | null>;
  /**
   * The score table of each solo game that reached its end, from the website's server, which
   * replayed the game and names it after the account (docs/cadrage.md, Scores et classements).
   * With it, the end of a game asks no name and writes nothing to localStorage: it shows this
   * table, on a black screen until it comes, or the exe's table on a rejection. Coop games and
   * the menu's visits keep the local tables.
   */
  loadScoreTables?: (game: {
    world: World;
    difficulty: Difficulty;
  }) => Promise<readonly ServerScoreRow[]>;
  /** Called after each settings change in the menu, once localStorage has it. */
  onSettingsChange?: (settings: Settings) => void;
  /**
   * The website's own world backgrounds and walls instead of the asset pack's (data/images.ts).
   * The downloadable game never sets it: it keeps the original art.
   */
  freeArt?: boolean;
  /**
   * "en": the messages, the names of the worlds and difficulties, the end text and the notice in
   * English (data/englishTexts.ts). French, as in blaster.cfg, by default: the downloadable game
   * never sets it.
   */
  language?: "fr" | "en";
  /**
   * Only the demo, as a page's illustration: a new demo starts where the original would go back
   * to the menu, and the game reads no input and plays no sound. Ignores `start`.
   */
  demo?: boolean;
  /**
   * A canvas the page shows over the whole display, in fullscreen: the engine draws the game
   * screen on it as large as it fits, the sides filled with the current side decor while the
   * playfield shows, black otherwise. The game's own canvas stays over it, unseen, at the size
   * of the game screen: it takes the mouse. Left alone while the page hides it.
   */
  sides?: HTMLCanvasElement;
}

/** What the page can do with a mounted game. */
export interface GameHandle {
  /**
   * Launches the `start` game that `waitForBegin` held back, or launches it again after a stop
   * with `menu: false`; does nothing while a game runs.
   */
  begin(): void;
  /** The settings in use, as the in-game menu shows them. */
  readonly settings: Readonly<Settings>;
  /** Changes settings from outside the game, as the in-game menu does (onSettingsChange too). */
  setSettings(change: Partial<Settings>): void;
  /** Stops the game where it is, for as long as the page does not show it. */
  setPaused(paused: boolean): void;
}

// Loaded once per page, art and menu: mounting the game again does not fetch the pack again.
const assetsLoads = new Map<string, Promise<Assets>>();

/** Runs the whole game, menus included, on `canvas`. Resolves once it is running. */
export async function mountGame(
  canvas: HTMLCanvasElement,
  options: MountOptions = {},
): Promise<GameHandle | null> {
  const signal = options.signal ?? new AbortController().signal;
  const demoOnly = options.demo ?? false;
  const start = demoOnly ? undefined : options.start;
  // Every listener of the game is an input: the demo alone takes none.
  const listen = <E extends Event>(target: EventTarget, type: string, handler: (e: E) => void) => {
    if (!demoOnly) target.addEventListener(type, handler as EventListener, { signal });
  };

  // Fetched along with the assets, not after them.
  const keptSettings = options.loadSettings?.().catch(() => null);
  const freeArt = options.freeArt ?? false;
  const english = options.language === "en";
  /** Asks for the click that locks the mouse, centred on the screen. */
  const clickPrompt = english ? "click" : "clic";
  const clickPromptX = (SCREEN_WIDTH - clickPrompt.length * GLYPH_W) >> 1;
  const withMenu = !demoOnly && (!start || (options.menu ?? true));
  const withSounds = !demoOnly;
  const loadKey = `${freeArt}/${withMenu}/${withSounds}`;
  let assetsLoad = assetsLoads.get(loadKey);
  if (!assetsLoad) {
    assetsLoad = loadAssets(undefined, freeArt, withMenu, withSounds).catch((error: unknown) => {
      assetsLoads.delete(loadKey);
      throw error;
    });
    assetsLoads.set(loadKey, assetsLoad);
  }
  const assets = await assetsLoad;
  const kept = await keptSettings;
  if (signal.aborted) return null;

  // The demo draws off screen, then shows its frames widened to the page's frame (present()).
  const screen = new Screen(demoOnly ? document.createElement("canvas") : canvas, {
    autoFit: options.fit !== "host",
    signal,
    fullscreenTarget: options.fullscreenTarget,
  });
  const { ctx } = screen;
  const recolorer = new SheetRecolorer(assets.images.get(SHEET_LOW_MASK)!);
  const flasher = new IconFlasher(assets.images.get(SHEET_FLASH_MASK)!);

  const storage = browserStorage();
  const settings = keptSettings ? adoptSettings(storage, kept ?? null) : loadSettings(storage);
  const audio: AudioOutput = demoOnly ? SILENT_AUDIO : new GameAudio(assets.sounds, signal);
  audio.setVolume(settings.musicVolume);
  /** Electron serves dist/ over app://. The desktop version stays with the original on these. */
  const desktop = location.protocol === "app:";
  /** Built on the first menu frame: without the menu, its images are not loaded. */
  let menuRenderer: MenuRenderer | undefined;
  const menuRendererOf = () =>
    (menuRenderer ??= new MenuRenderer(
      assets.images.get("backgrounds/title")!,
      assets.images.get("sprites/menu")!,
      assets.images.get(MENU_INDEX_MASK)!,
      new BitmapFont(assets.images.get(MENU_FONT)!, "#000"),
      !desktop,
    ));

  const cfgTexts = assets.config.texts;
  const cfgMenus = desktop ? cfgTexts.menus : withLimbesLabel(cfgTexts.menus);
  const texts = english
    ? englishTexts({ ...cfgTexts, menus: cfgMenus })
    : { ...cfgTexts, menus: cfgMenus };
  // Per mount: the assets, shared by every mount of the page, keep the texts of the cfg.
  const config: GameConfig = { ...assets.config, texts };
  const menuTexts = texts.menus;
  const newMenu = () => new Menu(menuTexts, settings, desktop ? ORIGINAL_WORLDS : WORLDS);
  const backgroundOf = (name: string): CanvasImageSource => assets.images.get(name)!;
  const wallsOf = (w: World): Walls | undefined => {
    if (!freeArt) return undefined;
    const names = freeArtWalls(w);
    return {
      left: assets.images.get(names.left)!,
      right: assets.images.get(names.right)!,
      dim: freeArtDim(w),
    };
  };
  const backgroundAt = (w: World, level: number) => backgroundImage(w, level);

  type Scene =
    | "slides"
    | "menu"
    | "game"
    | "scores"
    | "film"
    | "final"
    | "transition"
    | "notice"
    | "seed"
    | "table"
    | "waiting";
  let scene: Scene = "slides";
  let menu = newMenu();
  let world: World = "space";
  let difficulty: Difficulty = Difficulty.Easy;
  let game!: Game;
  /** What the main loop calls: the game itself, or its recorder in a solo game. */
  let driver!: GameDriver;
  let recorder: GameRecorder | null = null;
  let replaySetup: ReplaySetup | null = null;
  /** Game ends seen in the recorded chain, for the replay check of the dev server. */
  let recordedEnds = 0;
  /** Player 2 of the last game, null alone: the scores follow it. */
  let partner: Partner | null = null;
  /** 0x401142: the demo keeps the menu module, and so does the game a demo can turn into. */
  let menuMusicInGame = false;
  let keyboard = new KeyboardPaddle(0);
  let keyboard2 = new KeyboardPaddle(0);
  let show = new Slideshow(BOOT_SLIDES);
  let showMusic: MusicName = MENU_MUSIC;
  let afterShow = () => startTransition(new Transition(), backToMenu);
  let scores!: ScoresScreen;
  let scoresBackground = "";
  /** 0x408C2E: two players write to the coop table. */
  let scoresCoop = false;
  let afterScores = () => {};
  let notice = new Notice();
  let afterNotice = () => {};
  let final!: FinalScreen;
  const films = new FilmRenderer();
  /** The end film: undefined while it loads, null if it cannot be played. */
  let endFile: FlcFile | null | undefined;
  let endFilm: Film | null = null;
  /** Only picks the background of a visit from the menu. */
  const screenRng = new Rng(Date.now());
  let transition: Transition | null = null;
  let afterTransition = () => {};
  let onTransitionTick = () => {};
  /** The screen being left, frozen while it fades (the original simply stops drawing). */
  const frozen = document.createElement("canvas");
  frozen.width = SCREEN_WIDTH;
  frozen.height = SCREEN_HEIGHT;

  const mouse = new MouseAccumulator(settings.mouseSensitivity);
  const unbindPointerLock = bindPointerLock(
    canvas,
    mouse,
    () => !demoOnly && scene === "game" && !game.demo,
  );
  const keys = new KeyState();
  const fire = new FireLatch();
  /** Player 2's fire in coop: Ctrl, as in the original (0x407023). */
  const fire2 = new FireLatch();
  const locked = () => document.pointerLockElement === canvas;
  const pointMenu = (e: MouseEvent) => {
    const { x, y } = screen.toLogical(e.clientX, e.clientY);
    if (scene === "menu") menu.pointAt(x, y);
  };
  listen<MouseEvent>(canvas, "mousedown", (e) => {
    // A tap can come without any move before it.
    pointMenu(e);
    // The demo ends on a click (0x406FE1), and leaves the mouse free.
    if (locked() || scene !== "game" || game.demo) fire.press();
  });
  listen(window, "mouseup", () => fire.release());
  listen(window, "mousemove", pointMenu);
  listen(window, "blur", () => {
    fire.clear();
    fire2.clear();
  });
  listen(document, "pointerlockchange", () => {
    if (!locked()) fire.clear();
  });

  function setScene(next: Scene): void {
    scene = next;
    const shown = demoOnly || next === "game" || next === "transition";
    canvas.style.cursor = shown ? "" : "none";
  }
  setScene("slides");

  /** Whether the transition's frozen frame shows the playfield. */
  let frozenPlayfield = false;
  /** The screen holds the walls and their side decor; the menu, slides and films do not. */
  function showsPlayfield(): boolean {
    if (scene === "transition") return frozenPlayfield;
    return scene === "game" || scene === "scores";
  }

  function startTransition(t: Transition, then: () => void, onTick = () => {}): void {
    frozen.getContext("2d")!.drawImage(screen.canvas, 0, 0);
    frozenPlayfield = showsPlayfield();
    transition = t;
    afterTransition = then;
    onTransitionTick = onTick;
    setScene("transition");
  }

  function showNotice(then: () => void): void {
    notice = new Notice();
    afterNotice = then;
    setScene("notice");
  }

  function backToMenu(): void {
    menu = newMenu();
    setScene("menu");
  }

  /** 0x4011A4: the music changes first, then 0x401D18 fades out and the game fades in. */
  function startGame(event: Extract<MenuEvent, { kind: "play" }>): void {
    world = event.world;
    difficulty = event.difficulty;
    partner = event.partner;
    // Still within the activation of the validating click or key.
    lockPointer(canvas);
    menuMusicInGame = false;
    audio.playMusic(worldMusic(world, assets.config.startLevel));
    // Asked during the fade, so the server's answer is usually there before it ends.
    askSeed();
    const t = new Transition({ musicTicks: musicFadeTicks(settings.musicVolume) });
    startTransition(t, () => withSeed(newGame));
  }

  /** A new game in `world` and `difficulty`, alone or with `partner`. */
  function newGame(seed: number): void {
    const levels = assets.levels[WORLD_LEVELS[world]];
    const lifePoints = desktop ? 0 : SPARE_LIFE_POINTS;
    const rules = desktop ? config : webConfig(config, difficulty);
    game = new Game(rules, levels, difficulty, new Rng(seed), lifePoints, false, partner);
    // Only a solo game can be replayed: the coop of the website is not online.
    recorder = partner === null ? new GameRecorder(game, seed) : null;
    driver = recorder ?? game;
    replaySetup = { config: rules, levels, difficulty, spareLifePoints: lifePoints };
    recordedEnds = 0;
    const speed = keyboardSpeed(forDifficulty(assets.config.startSpeed, difficulty));
    keyboard = new KeyboardPaddle(speed);
    // Not in the original: player 2 takes the same acceleration as the player 1 keyboard.
    keyboard2 = new KeyboardPaddle(speed);
    mouse.reset();
    setScene("game");
  }

  /** The server's seed for the next game, null when the engine draws its own. */
  let pendingSeed: { seed?: number; failed?: boolean } | null = null;
  let afterSeed: (seed: number) => void = () => {};
  /** Solo games on the website take the server's seed; a coop game is never sent. */
  const serverSeeds = () => options.newSeed !== undefined && partner === null;

  function askSeed(): void {
    pendingSeed = null;
    if (!serverSeeds()) return;
    const asked: { seed?: number; failed?: boolean } = {};
    pendingSeed = asked;
    options.newSeed!({ world, difficulty }).then(
      (seed) => (asked.seed = seed >>> 0),
      () => (asked.failed = true),
    );
  }

  /** The score table of the game that just ended: rows undefined until it comes, null if it failed. */
  let pendingTable: { rows?: readonly ServerScoreRow[] | null } | null = null;
  let afterTable = () => {};

  /** Asked at the end, after onGameEnd: the page sends the log first. */
  function askTable(): void {
    pendingTable = null;
    if (!options.loadScoreTables || partner !== null) return;
    const asked: { rows?: readonly ServerScoreRow[] | null } = {};
    pendingTable = asked;
    options.loadScoreTables({ world, difficulty }).then(
      (rows) => (asked.rows = rows),
      () => (asked.rows = null),
    );
  }

  /** Runs `then` with the seed of the next game, on a black screen until the server's is there. */
  function withSeed(then: (seed: number) => void): void {
    if (!pendingSeed) return then(Date.now() >>> 0);
    afterSeed = then;
    setScene("seed");
    updateSeed();
  }

  function updateSeed(): void {
    if (pendingSeed?.failed) {
      pendingSeed = null;
      leave("seedRefused");
    } else if (pendingSeed?.seed !== undefined) {
      const { seed } = pendingSeed;
      pendingSeed = null;
      afterSeed(seed);
    }
  }

  /**
   * 0x4010E4: a world drawn at random, on medium, straight into 0x401D18 with the music as it is.
   * The original also draws 1 or 2 players (0x4010E4): the demo of the remake plays alone.
   */
  function startDemo(): void {
    const worlds = desktop ? ORIGINAL_WORLDS : WORLDS;
    const rng = new Rng(Date.now());
    world = worlds[rng.rand(worlds.length - 1)]!;
    difficulty = Difficulty.Medium;
    menuMusicInGame = true;
    startTransition(new Transition(), () => {
      const levels = assets.levels[WORLD_LEVELS[world]];
      const lifePoints = desktop ? 0 : SPARE_LIFE_POINTS;
      const rules = desktop ? config : webConfig(config, difficulty);
      game = new Game(rules, levels, difficulty, rng, lifePoints, true);
      driver = game;
      recorder = null;
      mouse.reset();
      setScene("game");
    });
  }

  const gameMusic = (): MusicName => (menuMusicInGame ? MENU_MUSIC : worldMusic(world, game.level));

  /** The wait of 0x40666A is only there when the module changes (0x4077AF). */
  const musicTicks = (name: MusicName | null) =>
    audio.music === name ? 0 : musicFadeTicks(settings.musicVolume);

  /** 0x401F95 then 0x4011B4: back to the menu music, and its loop fades the screen out. */
  function returnToMenu(waitRelease: boolean): void {
    document.exitPointerLock();
    const t = new Transition({
      waitRelease,
      musicTicks: musicTicks(MENU_MUSIC),
      onMusic: () => audio.playMusic(MENU_MUSIC),
    });
    startTransition(t, backToMenu);
  }

  /** Where a game ends for good: the menu, or a black screen handed to the page. */
  function leave(reason: StopReason): void {
    const target = leaveTarget(
      { menu: options.menu ?? true, started: start !== undefined },
      reason,
    );
    if (target.kind === "menu") return returnToMenu(target.waitRelease);
    document.exitPointerLock();
    // The music plays on: begin() starts the same world again.
    startTransition(new Transition({ waitRelease: target.waitRelease }), () => {
      setScene("waiting");
      options.onStop?.(reason);
    });
  }

  /** 0x408BB9, from a dark screen. The Transition after it starts with the wait for the release. */
  function openScores(
    background: string,
    entry: { score: number; level: number } | null,
    leave: () => void,
    coop: boolean,
  ): void {
    const asked = entry && pendingTable;
    if (asked) {
      if (asked.rows === undefined) {
        afterTable = () => openScores(background, entry, leave, coop);
        setScene("table");
        return;
      }
      pendingTable = null;
    }
    const ticks = musicTicks(SCORES_MUSIC);
    audio.playMusic(SCORES_MUSIC);
    scoresCoop = coop;
    const title = (table: ScoreTableId) => tableTitle(table, menuTexts);
    if (asked) {
      // The server already holds the game, with the pseudo for a name: nothing to enter.
      const table = serverTable(asked.rows!);
      const id = { world, difficulty };
      scores = new ScoresScreen(table, null, ticks, { id, load: () => table, title, fixed: true });
    } else {
      const load = (table: ScoreTableId | null) => loadScores(storage, scoresKey(table, coop));
      const id = desktop ? null : { world, difficulty, coop };
      scores = new ScoresScreen(load(id), entry, ticks, id && { id, load, title });
    }
    scoresBackground = background;
    afterScores = leave;
    setScene("scores");
  }

  const gameEntry = () => ({ score: game.player.score, level: game.level });

  /** 0x408AD9: fade out, scores, fade out. The mouse stays locked for the next game (0x401FB4). */
  function showGameOverScores(): void {
    const music = gameMusic();
    const leave = () => {
      // On the website one log is one game: the next one is a new engine with a new seed.
      const fresh = serverSeeds();
      if (fresh) askSeed();
      const t = new Transition({
        waitRelease: true,
        musicTicks: musicTicks(music),
        onMusic: () => audio.playMusic(music),
      });
      startTransition(t, () => (fresh ? withSeed(newGame) : setScene("game")));
    };
    startTransition(new Transition(), () =>
      openScores(backgroundAt(world, game.level), gameEntry(), leave, game.coop),
    );
  }

  /** 0x408710: module and fade out of 0x407143, its FLC, a fade out, then the text. */
  function showEnding(): void {
    document.exitPointerLock();
    endFilm = null;
    if (playsEndFilm(desktop)) {
      endFile = undefined;
      loadEndFilm().then(
        (file) => (endFile = file),
        (error: unknown) => {
          console.error(error);
          endFile = null;
        },
      );
    } else {
      endFile = null;
    }
    const t = new Transition({
      musicTicks: musicTicks(SCORES_MUSIC),
      onMusic: () => audio.playMusic(SCORES_MUSIC),
    });
    startTransition(t, () => setScene("film"));
  }

  function showFinal(): void {
    endFile = undefined;
    endFilm = null;
    final = new FinalScreen(config.texts.final);
    setScene("final");
  }

  function updateEndFilm(): void {
    if (!endFilm) {
      // The original reads the file as it plays: here the screen stays black until it is there.
      if (endFile === undefined) return;
      // 0x40715E goes on without the film.
      if (endFile === null) return showFinal();
      endFilm = new Film(endFile, ENDING_STEPS);
    }
    if (endFilm.tick(fire.take())) {
      // The last picture is on screen as soon as it is decoded: it is the one that fades out.
      films.draw(ctx, endFilm, endFilm.fade);
      startTransition(new Transition(), showFinal);
    }
  }

  /** 0x4011FF: the module, then in a loop 0x407078, which plays intro.flc, and the pictures. */
  function showCredits(): void {
    const t = new Transition({
      musicTicks: musicTicks(CREDITS_MUSIC),
      onMusic: () => audio.playMusic(CREDITS_MUSIC),
    });
    startTransition(t, () => {
      show = new Slideshow(CREDITS_SLIDES, {
        loop: true,
        keyExits: true,
        lastOrder: CREDITS_LAST_ORDER,
        // Loaded whenever the menu is, and only the menu leads here.
        film: () => new Film(assets.intro!),
      });
      showMusic = CREDITS_MUSIC;
      afterShow = () => returnToMenu(false);
      if (desktop) setScene("slides");
      else showNotice(() => setScene("slides"));
    });
  }

  /**
   * 0x4012AA fades out and exits. A browser refuses to close a tab it did not open by script:
   * the menu then comes back, at the volume it had.
   */
  function quit(): void {
    let volume = settings.musicVolume;
    const t = new Transition();
    const onTick = () => {
      volume = quitVolume(volume);
      audio.setVolume(volume);
    };
    startTransition(
      t,
      () => {
        window.close();
        audio.setVolume(settings.musicVolume);
        backToMenu();
      },
      onTick,
    );
  }

  function menuEvent(event: MenuEvent | null): void {
    if (event?.kind === "play") startGame(event);
    if (event?.kind === "quit") quit();
    if (event?.kind === "credits") showCredits();
    if (event?.kind === "demo") startDemo();
    // 0x408AA1, then 0x4074C5: one of the first 4 backgrounds of the last world (0x404F42 with 3).
    if (event?.kind === "scores") {
      const background = backgroundAt(world, screenRng.rand(3) + 1);
      const coop = event.coop;
      startTransition(new Transition(), () =>
        openScores(background, null, () => returnToMenu(true), coop),
      );
    }
    if (event?.kind === "settings") applySettings();
  }

  function applySettings(): void {
    audio.setVolume(settings.musicVolume);
    mouse.sensitivity = settings.mouseSensitivity;
    saveSettings(storage, settings);
    options.onSettingsChange?.({ ...settings });
  }

  let showStats = false;
  const stats = { ticks: 0, frames: 0, tps: 0, fps: 0, since: performance.now() };

  /** In a coop game at the keyboard, Space and the arrows belong to player 2. */
  const keyboardPartner = () => scene === "game" && game.partner === "keyboard";
  const ARROWS: Record<string, Arrow> = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
  };
  /** Pressed since the last tick, in the menu. */
  let escapePressed = false;
  /** [ebp] holds the last key until the main loop looks at it (0x401EF9, 0x401F37). */
  let gameKey: string | null = null;
  let anyKeyPressed = false;
  const heldFireKeys = new Map<string, FireLatch>();

  listen<KeyboardEvent>(window, "keydown", (e) => {
    // A held arrow keeps moving the bars.
    if (scene === "menu" && ARROWS[e.code]) menu.arrow(ARROWS[e.code]!);
    const typing = scene === "scores" && scores.editing;
    // Enter still held from the game must not validate a name nobody has seen.
    const heldValidation = e.repeat && (e.key === "Enter" || e.key === "Escape");
    if (typing && !heldValidation && !e.ctrlKey && !e.metaKey) {
      if (e.key.length === 1) e.preventDefault();
      scores.key(e.key);
    }
    if (e.repeat) return;
    if (scene === "scores" && scores.switchable && ARROWS[e.code]) {
      scores.arrow(ARROWS[e.code]!);
      return;
    }
    anyKeyPressed = true;
    if (!typing && e.code === "KeyF") void screen.toggleFullscreen();
    if (!typing && e.code === "KeyS") showStats = !showStats;
    const owner = fireOwner(e.code, keyboardPartner());
    if (owner !== null) {
      // Released on the latch it pressed, even if the game ended in between.
      heldFireKeys.set(e.code, owner === 2 ? fire2 : fire);
      heldFireKeys.get(e.code)!.press();
    }
    if (e.code === "Escape" && scene === "menu") escapePressed = true;
    if ((e.code === "Escape" || e.code === "KeyP") && scene === "game") gameKey = e.code;
  });
  listen<KeyboardEvent>(window, "keyup", (e) => {
    heldFireKeys.get(e.code)?.release();
    heldFireKeys.delete(e.code);
  });

  function updateGame(): void {
    if (game.paused) {
      // 0x4020C1: a key or fire ends the pause, the arrows and the pause key included.
      driver.tick({ paddleDx: 0, fire: false });
      const fired = fire.take();
      if (anyKeyPressed || fire2.take() || fired) driver.endPause();
      gameKey = null;
      return;
    }
    if (gameKey === "Escape" && game.canLeave) {
      gameKey = null;
      reportEnd("left");
      leave("left");
      return;
    }
    // 0x401F5C: fire, Space included, ends the demo once released; Esc does the same above.
    if (game.demo && game.canLeave && fire.take()) {
      returnToMenu(true);
      return;
    }
    if (gameKey === "KeyP" && game.canPause) {
      gameKey = null;
      driver.startPause();
    }
    const moving = [...game.balls, ...game.monsterSystem.monsters, ...game.shotSystem.shots];
    prevBalls = new Map(moving.map((b) => [b, { x: b.x, y: b.y }]));
    const left = keys.isDown("ArrowLeft");
    const right = keys.isDown("ArrowRight");
    const shared = game.partner === "keyboard";
    const paddleDx = mouse.take() + (shared ? 0 : keyboard.step(left, right));
    const paddle2Dx = shared ? keyboard2.step(left, right) : 0;
    driver.tick({ paddleDx, fire: fire.take(), paddle2Dx, fire2: fire2.take() });
    audio.playSounds(game.sounds);
    audio.playMusic(gameMusic());
    // A game over too, where the original would go on with the scores and a real game (0x401FCE).
    if (demoOnly && (game.demoOver || game.scoresDue)) {
      startDemo();
      return;
    }
    // 0x401F72: the end of the countdown does not wait for anything.
    if (game.demoOver) returnToMenu(false);
    if (game.scoresDue) {
      game.scoresDue = false;
      reportEnd("gameOver");
      showGameOverScores();
    }
    if (game.finished) {
      reportEnd("finished");
      showEnding();
    }
  }

  /** Dev server only: the recorded game must replay to the end the player just reached. */
  function checkReplay(kind: GameEnd["kind"]): void {
    if (!import.meta.env.DEV || !recorder || !replaySetup) return;
    recordedEnds++;
    const seen = { kind, score: game.player.score, level: game.level };
    try {
      const { ends, ticks } = replay(replaySetup, recorder.log);
      const last = ends[ends.length - 1];
      const same =
        ends.length === recordedEnds &&
        last?.kind === seen.kind &&
        last.score === seen.score &&
        last.level === seen.level;
      if (same) console.info(`replay check ok: ${kind}, score ${seen.score}, ${ticks} ticks`);
      else console.warn("replay check failed", { seen, replayed: ends });
    } catch (error: unknown) {
      console.warn("replay check refused the log", error);
    }
  }

  // Ball positions before the last tick, for drawing between ticks.
  let prevBalls = new Map<object, { x: number; y: number }>();
  /** Farther than this in one tick is a teleport: no interpolation. */
  const MAX_LERP = 32;

  const loop: LoopCallbacks = {
    update() {
      switch (scene) {
        case "menu": {
          const event = menu.tick(fire.take(), escapePressed);
          escapePressed = false;
          audio.playSounds(menu.sounds);
          menuEvent(event);
          break;
        }
        case "game":
          updateGame();
          break;
        case "slides": {
          const over = show.tick(fire.take(), anyKeyPressed, audio.musicOrder);
          if (show.firstFadedIn) audio.playMusic(showMusic);
          if (over) afterShow();
          break;
        }
        case "scores":
          if (scores.tick(fire.take(), anyKeyPressed)) {
            // 0x408D71: only a validated name reaches the file.
            if (scores.rank !== null) {
              saveScores(storage, scores.table, scoresKey(scores.tableId, scoresCoop));
            }
            afterScores();
          }
          break;
        case "film":
          updateEndFilm();
          break;
        case "final":
          if (final.tick(fire.take(), anyKeyPressed)) {
            // 0x401C87 comes after these scores: the module they bring back is theirs.
            openScores(
              backgroundAt(world, game.level),
              gameEntry(),
              () => leave("finished"),
              game.coop,
            );
          }
          break;
        case "notice":
          if (notice.tick(fire.take(), anyKeyPressed)) afterNotice();
          break;
        case "transition":
          onTransitionTick();
          if (transition!.tick(fire.take())) afterTransition();
          break;
        case "seed":
          updateSeed();
          break;
        case "table":
          if (pendingTable?.rows !== undefined) afterTable();
          break;
        case "waiting":
          break;
      }
      anyKeyPressed = false;
      stats.ticks++;
    },
    render(alpha) {
      if (scene === "menu") {
        menuRendererOf().draw(ctx, menu);
        applyFade(ctx, menu.fade);
      } else if (scene === "transition") {
        ctx.drawImage(frozen, 0, 0);
        applyFade(ctx, transition!.fade);
      } else if (scene === "slides") {
        drawSlide(ctx, show, assets.images, films);
      } else if (scene === "seed" || scene === "table" || scene === "waiting") {
        black(ctx);
      } else if (scene === "film") {
        if (endFilm) films.draw(ctx, endFilm, endFilm.fade);
        else black(ctx);
      } else if (scene === "scores") {
        drawScores(
          ctx,
          scores,
          backgroundOf(scoresBackground),
          worldSheet(scoresBackground),
          font(),
          wallsOf(world),
        );
      } else if (scene === "notice") {
        drawNotice(ctx, english ? NOTICE_BLOCKS_EN : NOTICE_BLOCKS);
      } else if (scene === "final") {
        drawFinal(ctx, final, font());
      } else {
        renderGame(alpha);
      }

      stats.frames++;
      const now = performance.now();
      if (now - stats.since >= 1000) {
        stats.tps = Math.round((stats.ticks * 1000) / (now - stats.since));
        stats.fps = Math.round((stats.frames * 1000) / (now - stats.since));
        stats.ticks = stats.frames = 0;
        stats.since = now;
      }
      if (showStats) {
        ctx.fillStyle = "#fff";
        ctx.font = "12px monospace";
        ctx.fillText(
          `TPS ${stats.tps}/${TICK_RATE}  FPS ${stats.fps}  x${+screen.currentScale.toFixed(2)}  [F] fullscreen  [S] stats`,
          8,
          476,
        );
      }
      present();
    },
  };

  const demoView = demoOnly ? new WideView(canvas, signal, "frame") : null;
  const sidesView =
    options.sides && !demoOnly ? new WideView(options.sides, signal, "display") : null;

  /** The frame just drawn, widened to the page's views: their sides fade with the screen. */
  function present(): void {
    demoView?.present(screen.canvas);
    if (sidesView?.shown) sidesView.present(screen.canvas, showsPlayfield());
  }

  /** Null while paused: a new loop starts from the next frame, without catching up. */
  let stopLoop: (() => void) | null = startLoop(loop);

  signal.addEventListener("abort", () => {
    stopLoop?.();
    stopLoop = null;
    unbindPointerLock();
    if (locked()) document.exitPointerLock();
  });
  if (demoOnly) startDemo();
  else if (start && options.waitForBegin) setScene("waiting");
  else if (start) startGame({ kind: "play", ...start, partner: null });

  const handle: GameHandle = {
    begin() {
      if (start && scene === "waiting") startGame({ kind: "play", ...start, partner: null });
    },
    get settings() {
      return { ...settings };
    },
    setSettings(change) {
      // Checked like a stored setting: a value out of range falls back to the default.
      const next = adoptSettings(null, { ...settings, ...change });
      if (
        next.musicVolume === settings.musicVolume &&
        next.mouseSensitivity === settings.mouseSensitivity
      )
        return;
      Object.assign(settings, next);
      applySettings();
    },
    setPaused(paused) {
      if (paused) {
        stopLoop?.();
        stopLoop = null;
      } else if (!stopLoop && !signal.aborted) {
        stopLoop = startLoop(loop);
      }
    },
  };

  function reportEnd(kind: GameEndReport["kind"]): void {
    if (kind !== "left") checkReplay(kind);
    if (game.demo) return;
    options.onGameEnd?.({
      kind,
      world,
      difficulty,
      score: game.player.score,
      level: game.level,
      log: recorder?.log ?? null,
    });
    if (kind !== "left") askTable();
  }

  function worldSheet(background: string): HTMLCanvasElement {
    return recolorer.get(
      assets.images.get(worldImage(world, "sprite_sheet"))!,
      background,
      assets.backgroundColors[background]!,
    );
  }

  function renderGame(alpha: number): void {
    const background = backgroundAt(world, game.level);
    const sheet = worldSheet(background);
    drawPlayfield(ctx, backgroundOf(background), sheet, wallsOf(world));
    if (!game.bare) drawGame(alpha, sheet, background);
    applyFade(ctx, game.screenFade);
    if (!locked() && !game.demo) font().draw(ctx, clickPrompt, clickPromptX, 220, false);
  }

  function font(): BitmapFont {
    return new BitmapFont(
      assets.images.get(fontImage(world, freeArt))!,
      paletteColor(assets.palettes[WORLD_SKIN[world]], 0),
    );
  }

  /** A moving ball, shot or monster, interpolated between ticks. */
  function drawMoving(
    b: Ball,
    frame: number,
    alpha: number,
    sheet: CanvasImageSource,
    pitch?: number,
  ): void {
    const p = prevBalls.get(b);
    const near = p && Math.abs(b.x - p.x) <= MAX_LERP && Math.abs(b.y - p.y) <= MAX_LERP;
    const x = near ? Math.round(p.x + (b.x - p.x) * alpha) : b.x;
    const y = near ? Math.round(p.y + (b.y - p.y) * alpha) : b.y;
    drawSprite(ctx, sheet, spriteAt(frame, b.w, b.h, pitch), x, y);
  }

  function drawPaddle(
    sheet: HTMLCanvasElement,
    paddle: Paddle,
    paddleAnim: PaddleAnim | null,
    shotSystem: ShotSystem,
    skin: PlayerSkin,
    ahead: number,
  ): void {
    if (paddleAnim) {
      const { anim } = paddleAnim;
      if (paddleAnim.visible) {
        const frame = skinnedFrame(anim, skin);
        drawSprite(ctx, sheet, spriteAt(frame, anim.w, anim.h), paddleAnim.x, paddleAnim.y);
      }
    } else {
      const frame = skinnedFrame(paddle.anim, skin);
      drawSprite(ctx, sheet, spriteAt(frame, paddle.w, PADDLE_H), paddle.x + ahead, paddle.y);
    }
    for (const c of [shotSystem.miniLeft, shotSystem.miniRight, shotSystem.big]) {
      if (c.on)
        drawSprite(ctx, sheet, spriteAt(c.anim.frame, c.anim.w, c.anim.h), c.x + ahead, c.y);
    }
  }

  function drawGame(alpha: number, sheet: HTMLCanvasElement, background: string): void {
    const skin = ACTIVE_SKIN;
    for (let i = 0; i < GRID_CELLS; i++) {
      const address = cellSprite(game.grid, i);
      if (address === null) continue;
      const ref = spriteAt(address, BRICK_W, BRICK_H);
      drawSprite(
        ctx,
        sheet,
        ref,
        112 + (i % LEVEL_COLS) * BRICK_W,
        Math.floor(i / LEVEL_COLS) * BRICK_H,
      );
    }

    // 0x40675F draws the objects in slot order: capsules, balls, then the paddle.
    for (const c of game.capsules) {
      if (c.state !== CapsuleState.Falling) continue;
      const y = Math.round(c.y - CAPSULE_DY * (1 - alpha));
      drawSprite(ctx, sheet, capsuleSprite(skinnedCapsule(c.bonus!.code, skin)), c.x, y);
    }

    const { paddle, paddleAnim } = game;
    // Drawn with the mouse movement of the current tick already applied, to cut visible lag.
    const peeked = game.paused ? 0 : mouse.peek();
    const pending = game.reversed ? -peeked : peeked;
    const ahead = paddleAnim ? 0 : clampPaddleX(paddle, paddle.x + pending) - paddle.x;
    for (const b of game.balls) {
      if (b.state === BallState.Dead) continue;
      const frame = skinnedFrame(b.anim, skin);
      // A ball waiting on a paddle follows it; a moving one is interpolated.
      const second = b.stuckTo === 1 && game.paddle2;
      if (b.stuckOffset !== null && (second ? game.magnet2 : game.magnet).on) {
        drawSprite(ctx, sheet, spriteAt(frame, b.w, b.h), b.x + (second ? 0 : ahead), b.y);
        continue;
      }
      drawMoving(b, frame, alpha, sheet);
    }

    // Next in slot order: each paddle and its cannons, the monsters, then the shots.
    drawPaddle(sheet, paddle, paddleAnim, game.shotSystem, skin, ahead);
    // Player 2 keeps the colours from the original (§4.6).
    if (game.paddle2)
      drawPaddle(sheet, game.paddle2, game.paddleAnim2, game.shotSystem2!, "player2", 0);
    const { shots } = game.shotSystem;
    const monsterSheet = assets.images.get(worldImage(world, "monsters"))!;
    for (const m of game.monsterSystem.monsters) {
      if (m.state === BallState.Dead) continue;
      // An explosion stands still: nothing to interpolate from the monster's last place.
      if (m.state === BallState.Lost) {
        drawSprite(ctx, monsterSheet, spriteAt(m.anim.frame, m.w, m.h, MONSTER_PITCH), m.x, m.y);
      } else {
        drawMoving(m, m.anim.frame, alpha, monsterSheet, MONSTER_PITCH);
      }
    }
    for (const s of shots) {
      if (s.state !== BallState.Dead) drawMoving(s, s.anim.frame, alpha, sheet);
    }

    drawHud(
      ctx,
      sheet,
      font(),
      {
        score: game.player.score,
        level: game.level,
        lives: game.livesShown,
        message: game.message,
      },
      skin,
    );
    if (game.bonus.icon !== null) {
      const { x, y } = BONUS_ICON_POS;
      flasher.draw(ctx, sheet, background, game.bonus.icon, game.flash.shown, x, y);
    }
  }

  return handle;
}
