import { SCORE_TABLE_ROWS } from "@brick-blaster/contracts";
import type { ServerScoreRow } from "@brick-blaster/game/mount";
import { getLeaderboard, getScoreTables } from "../api/scores";
import { SITE_WORLDS, type EngineGame } from "./useServerGames";

/**
 * The game's score tables, kept by the server (docs/cadrage.md, Scores et classements): after a
 * game, the screen shows the player's private table of that world and difficulty, named after
 * the account, or the online top of a ranked game. Nothing the client says enters them: the
 * tables are read once the server has replayed the game.
 *
 * @param replayed resolves once the last game sent is replayed
 * @param ranked whether the game that ended was a ranked Limbes game
 */
export function useScoreTables(
  replayed: () => Promise<void>,
  ranked: (game: EngineGame) => boolean,
) {
  const loadScoreTables = async (game: EngineGame): Promise<ServerScoreRow[]> => {
    await replayed();
    if (ranked(game)) {
      const reply = await getLeaderboard(game.difficulty);
      if (!reply.ok) throw new Error(reply.error);
      return reply.data.entries
        .slice(0, SCORE_TABLE_ROWS)
        .map(({ score, level, pseudo }) => ({ score, level, name: pseudo }));
    }
    const reply = await getScoreTables();
    if (!reply.ok) throw new Error(reply.error);
    const { pseudo, tables } = reply.data;
    return tables[SITE_WORLDS[game.world]][game.difficulty].map((row) => ({
      ...row,
      name: pseudo,
    }));
  };
  return { loadScoreTables };
}
