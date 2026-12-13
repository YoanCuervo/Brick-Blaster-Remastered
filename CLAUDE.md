# Brick Blaster Remastered

Faithful web + Windows remake of Brick Blaster (Eclipse, 1999): original rules, modern comfort; original assets in the .exe, free ones on the website.
Scope, choices and legal: [`docs/cadrage.md`](docs/cadrage.md). Reverse-engineered rules of the original (source of truth for gameplay): [`BRICK_BLASTER_ANALYSE.md`](BRICK_BLASTER_ANALYSE.md).

## Stack

- Game: TypeScript + Canvas 2D + Vite, no game framework, no React.
- 640×480 logical resolution, integer pixel scaling, optional fullscreen. Website fullscreen only: the largest scale that fits, whole or not (`displayLayout` in `packages/game/src/render/demoSides.ts`).
- Deterministic engine: fixed 60 Hz step (one tick per vertical blank of the original 60 Hz mode, §4.2), seeded RNG. Never use `Math.random()` or wall-clock time in game logic.
- Music: chiptune3 (libopenmpt WASM), bundled locally. FLC: in-house decoder.
- Storage: localStorage (high scores, settings). No backend in V1.
- Desktop: Electron + electron-builder (Windows 10+ .exe).
- Tests: Vitest, game logic only. Lint: ESLint (typescript-eslint) + Prettier.

V2 (scope in `docs/cadrage.md`; done so far: monorepo, replay in `packages/game/src/game/replay.ts`, API skeleton and accounts, games and scores (server replay in worker threads), `packages/contracts`, `apps/web` wired to the API (server seed through `MountOptions.newSeed`), game settings on the account (`MountOptions.loadSettings` / `onSettingsChange`, `/jouer` only), `deploy/` (API image, website export, Caddy block, compose fragment), legal notice and privacy policy in `apps/web/src/pages/legal/` (shared facts in `legalInfo.ts`; the policy must follow any change to what the API stores or how long), the site in French and English (`apps/web/src/i18n/`, language kept on the account, emails in it; the game's English texts through `MountOptions.language`, `packages/game/src/data/englishTexts.ts`, the .exe stays French)): website hosting the game. npm-workspaces monorepo (`apps/web` React + TS + Vite, `apps/api` Node + TS + Fastify, `apps/desktop` Electron, `packages/game` the current engine, `packages/contracts` web/api schemas, `deploy/` this project's Dockerfiles and Caddy/compose fragments; the shared server config lives in a separate infra repo), MySQL, Brevo emails, OVH VPS behind Cloudflare. The backend decides everything: every score is replayed server-side from its seed and input log, never trusted from the client.

Launch state on 2026-12-11: all 11 launch steps are done and the site is open (`docs/cadrage.md` § Lancement). Production on `brickblaster.fr` is deployed from `main` (tag `v2.1.1`, 2026-12-13: website fixes, fullscreen at any resolution); the GitHub release `v2.0.0` stays the latest and holds the Windows installer.

## Commands

```bash
npm install
npm run dev            # browser version on http://localhost:5173 (needs assets/)
npm run dev:web        # website on http://localhost:5174, /api proxied to 127.0.0.1:3000; /charte shows the charter (dev only)
npm run build          # type-check + build of packages/game/dist/, apps/web/dist/ and apps/api/dist/, type-check of apps/desktop
npm test               # vitest in every workspace (packages/game, packages/contracts, apps/web, apps/api)
npm run dev:api        # API on http://127.0.0.1:3000, rebuilt and restarted on change (needs apps/api/.env)
npm run migrate        # apply apps/api/migrations/*.sql to the database of apps/api/.env
npm run lint
npm run format         # prettier (docs *.md are excluded on purpose)
npx vite --config tools/acceptance/vite.acceptance.config.ts   # dev server on port 5188, levels 39-40 reduced to one brick
npx vite --config tools/level-art/vite.level-art.config.ts     # port 5189: /?world=space&level=1&to=40&then=arcade-40,limbes-50 saves each level start to tools/level-art/out/
npm run electron:dev   # build, then run it in Electron (no HMR: use npm run dev to iterate)
npm run electron:build # local Windows installer in release/; add -- --dir for release/win-unpacked only
tools/.venv/Scripts/python.exe tools/extract/extract_assets.py   # regenerate assets/ from original/
docker build -f deploy/api.Dockerfile -t brick-blaster-api .     # VPS only: build, deploy and migrations in deploy/README.md
```

The installer build writes an uninstaller from an unknown .exe, which Windows Controlled Folder Access silently blocks under `Documents` (`__uninstaller.exe -> no files found`). Send the output elsewhere: `npm run electron:build -- -c.directories.output=C:/Users/cuerv/BrickBlaster-release`.

## Layout

npm workspaces: run every command from the root, which delegates to the right workspace.

```
packages/game/  @brick-blaster/game: engine + browser version (index.html, vite.config.ts)
  src/          game code (core/, game/, input/, render/, audio/, ui/, data/)
  src/assets/   free backgrounds, walls, font and music of the browser version (versioned, credits in CREDITS.md)
apps/desktop/   @brick-blaster/desktop: Electron main process (compiled to dist-electron/); copy-game.js
                copies packages/game/dist into apps/desktop/dist, served over app://
packages/contracts/ @brick-blaster/contracts: JSON schemas, types and field rules shared by web and api
apps/web/       @brick-blaster/web: React website (charter E of the claude.ai design canvas)
  src/styles/   tokens.css (colours by role), base.css (shared classes), fonts.css (self-hosted fonts)
  src/          routes.ts + router.tsx (in-house History API router), components/, pages/
  src/assets/   art/ (level illustrations), email/, logo/
apps/api/       @brick-blaster/api: Fastify + MySQL, bundled by Vite into dist/server.js and dist/migrate.js
                (Node cannot run the game sources as they are); migrations/NNNN_name.sql, applied in order
deploy/         api.Dockerfile, web.Dockerfile (exports dist/ for Caddy), brick-blaster.caddy, compose.yaml,
                api.env.example, README.md; the root .dockerignore allow-lists sources: no asset in an image
assets/         asset pack generated from original/ (NOT versioned, served by Vite as publicDir)
original/       read-only reference copy of the 1999 game (NOT versioned)
game/           playable test copy of the original with test cfg/levels (NOT versioned)
tools/extract/  DIET decompressor + asset extraction (Python)
tools/re/       disassembly helpers (capstone), output in tools/re/out/
tools/acceptance/ short-world dev config, never part of the build
tools/level-art/ dev page capturing level starts (free art) for the website illustrations
tools/limbes/   generates the Limbes backgrounds in packages/game/src/assets/backgrounds
tools/backgrounds/ generates the website's own Space/Arcade backgrounds, walls and colors.json
tools/font/     make_font.py: the website's in-game font, one PNG per world in packages/game/src/assets/fonts
tools/logo/     make_logo.py: website logos (apps/web/src/assets/logo) from logo-source.png
tools/          make_test_cfg.py, make_test_levels.py, blaster_cfg_original.txt
docs/           cadrage.md, merise.md (data model), audits/ (GDPR audit)
```

Python tooling runs in `tools/.venv` (capstone, Pillow), never in the system Python.

The API reads its configuration from the environment only (`apps/api/src/config.ts`): `DB_USER`, `DB_PASSWORD`, `DB_NAME` required; `DB_HOST`, `DB_PORT`, `API_HOST`, `API_PORT`, `API_TRUST_PROXY`, `SITE_URL` (default `http://localhost:5174`), `BREVO_API_KEY`, `MAIL_FROM` and `GAME_DATA_DIR` optional. `GAME_DATA_DIR` (default `../../assets`) holds the `config.json` and `levels.json` the server replays games with: the API refuses to start without them. Without `BREVO_API_KEY` the API writes emails, links included, to its log, which it only allows when `SITE_URL` is on localhost. Locally they sit in `apps/api/.env`, written by the user (Claude cannot read or write `.env*`) and loaded by Node's `--env-file-if-exists`. Local MySQL 8.0 runs on this machine; Docker is only for the VPS. The MySQL tests of `apps/api` are skipped, with a warning, when no database is configured.

## Conventions

- Answer the user in French. Code, identifiers, file names, comments and commits in English.
- Comments only to explain a non-obvious choice. When a rule comes from the original, cite the analysis section or address (e.g. `// §4.2, 0x404610`).
- Conventional Commits: `type(scope): message`. One branch per task. Never push to `main` or `develop`.
- Branch flow: task branches start from `develop` and their PRs target `develop`. `main` only receives `develop` through PRs.
- GitHub: no Claude attribution anywhere (no `Co-Authored-By` trailer, no "Generated with Claude Code" line). Claude may commit, push branches and open PRs; only the user merges PRs.
- Before coding: announce the files created or modified and the approach, then wait for approval.
- No new dependency (npm or pip) without explicit approval.
- Website entrance animations: slow ease-out, 500 ms, 24 px offset, 75 ms stagger.

## Fidelity rules

- Gameplay must match `BRICK_BLASTER_ANALYSE.md`. If a behaviour is undocumented or marked "probable", say so; do not invent. Prefer a targeted disassembly (`tools/re/`) or a test in `game/` over guessing.
- Units are the original ones: pixels per tick at 60 Hz, ticks for durations.
- Cover each decoded rule with a Vitest test.

## Assets

- The website (`freeArt: true`) uses its own free assets: backgrounds and walls (`tools/backgrounds/`), in-game font (`tools/font/`), level illustrations (`apps/web/src/assets/art`), music listed in `CREDITS.md`. It never loads the original menu images.
- The desktop .exe always keeps the original Eclipse assets, untouched.
- Eclipse assets and the .exe may be committed and published.
- End-of-project debt, still original on the website: sound effects (17 free sounds ready on `refs/heads/feat/free-sounds`, pushed, no PR, not wired); paddle and monster sprites (procedural attempt rejected on 2026-12-05; custom assets later, on an isolated branch). No other asset recreation before the end of the project.

## Legal

- V1 handles no personal data. V2 does: `/conform-cnil` audit passed on 2026-11-22 (`docs/audits/audit-cnil.md`); what is left before opening is in `deploy/README.md` § Before opening.
- No accessibility obligation; keep menus keyboard-usable and readable.

## Forbidden

- Reading or writing anything outside `C:\Users\cuerv\Documents\Dev\Brick_Blaster2k26`.
- Modifying `original/` or `tools/blaster_cfg_original.txt`.
- Modifying Limbes level 50 (`packages/game/src/data/limbesLevels.ts`).
- Committing `original/`, `game/`, `tools/blaster_cfg_original.txt`, `tools/.venv/`, `tools/deark/`, `tools/re/out/`, `.env*`.
- Reading or writing `.env*` files (blocked by permissions).
- Rebuilding `blaster.cfg` from scratch: it is read positionally and holds every game text (§5.1). Patch `blaster_cfg_original.txt` with `tools/make_test_cfg.py`.
