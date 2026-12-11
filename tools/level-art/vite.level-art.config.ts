// Dev server that captures game levels as 640×480 PNGs for the website's illustrations
// (apps/web/src/assets/art). `npm run build` never reads this file.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { mergeConfig } from "vite";
import base from "../../packages/game/vite.config.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, "out");

// A git worktree has no asset pack of its own: fall back to the main checkout's.
function assetPack(): string {
  const local = resolve(HERE, "../../assets");
  if (existsSync(local)) return local;
  const gitDir = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], {
    cwd: HERE,
    encoding: "utf8",
  }).trim();
  return resolve(gitDir, "../assets");
}

function saveCaptures(): Plugin {
  return {
    name: "level-art-save",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const { url, method } = req as unknown as { url?: string; method?: string };
        const name = url?.match(/^\/__capture\/([a-z]+_\d+(?:_en)?\.png)$/)?.[1];
        if (method !== "POST" || !name) return next();
        const chunks: Buffer[] = [];
        req.on("data", (chunk: Buffer) => chunks.push(chunk));
        req.on("end", () => {
          mkdirSync(OUT_DIR, { recursive: true });
          writeFileSync(join(OUT_DIR, name), Buffer.concat(chunks));
          res.end("ok");
        });
      });
    },
  };
}

export default mergeConfig(base, {
  root: HERE,
  publicDir: assetPack(),
  server: { port: 5189, strictPort: true, fs: { allow: [resolve(HERE, "../..")] } },
  plugins: [saveCaptures()],
});
