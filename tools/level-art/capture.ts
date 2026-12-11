// Starts a website game (free art) at ?world=&level=(&lang=en), waits for the round to be ready, ball on
// the paddle, and posts the canvas to the dev server. With &to=N it then goes on to level N.
import { mountGame, type World } from "../../packages/game/src/mount";

/** Long enough for the fade-in and the paddle's appearance animation. */
const SETTLE_MS = 4000;

const params = new URLSearchParams(location.search);
const world = (params.get("world") ?? "space") as World;
const level = Number(params.get("level") ?? "1");
const last = Number(params.get("to") ?? level);
/** &lang=en: the English game, saved as world_level_en.png. */
const language = params.get("lang") === "en" ? "en" : "fr";
const suffix = language === "en" ? "_en" : "";
const status = document.querySelector("#status")!;
status.textContent = `${world} ${level}`;

// The level comes from blaster.cfg's startLevel: rewrite it on the way in.
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const res = await realFetch(input, init);
  if (!String(input).endsWith("config.json")) return res;
  const config = (await res.json()) as Record<string, unknown>;
  return new Response(JSON.stringify({ ...config, startLevel: level }), {
    headers: { "Content-Type": "application/json" },
  });
};

// Without a locked mouse the game writes "clic" over the playfield.
const canvas = document.querySelector<HTMLCanvasElement>("#screen")!;
Object.defineProperty(document, "pointerLockElement", { get: () => canvas });
canvas.requestPointerLock = () => Promise.resolve();

await mountGame(canvas, {
  start: { world, difficulty: 1 },
  menu: false,
  fit: "host",
  freeArt: true,
  language,
});
await new Promise((done) => setTimeout(done, SETTLE_MS));

const png = await new Promise<Blob>((done) => canvas.toBlob((b) => done(b!), "image/png"));
await realFetch(`/__capture/${world}_${level}${suffix}.png`, { method: "POST", body: png });
status.textContent = `${world} ${level} saved`;

// &then=arcade-40,limbes-50: the worlds to capture next, from their level 1.
const [next, ...rest] = (params.get("then") ?? "").split(",").filter(Boolean);
if (level < last) {
  params.set("level", String(level + 1));
  location.search = params.toString();
} else if (next) {
  const [nextWorld, nextLast] = next.split("-");
  const search = new URLSearchParams({ world: nextWorld!, level: "1", to: nextLast! });
  if (language === "en") search.set("lang", "en");
  if (rest.length) search.set("then", rest.join(","));
  location.search = search.toString();
}
