import { useEffect, useState } from "react";
import { startGame } from "../../api/games";
import { checkSession } from "../../api/profile";
import { GameFrame, type GameStart } from "../../components/GameFrame";
import { GameOutcomeLine } from "../../components/GameOutcomeLine";
import { PageLayout } from "../../components/PageLayout";
import { useAccountSettings } from "../../hooks/useAccountSettings";
import { useScoreTables } from "../../hooks/useScoreTables";
import { SITE_WORLDS, useServerGames, type EngineGame } from "../../hooks/useServerGames";
import { useT } from "../../i18n/language";
import { Link, navigate } from "../../router";
import { ROUTES, WORLD_PARAMS, difficultyParam, signInUrl } from "../../routes";
import { difficultyName, worldName } from "../profile/format";
import "./Play.css";

// The site's world ids are French, the engine's are its own.
const ENGINE_WORLDS = { espace: "space", arcade: "arcade", limbes: "limbes" } as const;

interface Chosen {
  world: (typeof WORLD_PARAMS)[number];
  difficulty: 0 | 1 | 2;
  ranked: boolean;
}

/** The game chosen on the profile, from « ?monde=…&difficulte=…&classe=1 »; null without one. */
function readChoice(search: string): Chosen | null {
  const query = new URLSearchParams(search);
  const world = WORLD_PARAMS.find((w) => w === query.get("monde"));
  const difficulty = difficultyParam(query.get("difficulte"));
  if (world === undefined || difficulty === null) return null;
  // Only the Limbes have an online leaderboard.
  return { world, difficulty, ranked: world === "limbes" && query.get("classe") === "1" };
}

/** Sign-in, then back to this very game. */
const signInAgain = () =>
  navigate(signInUrl(window.location.pathname + window.location.search), { replace: true });

export function Play() {
  const t = useT();
  const chosen = readChoice(window.location.search);
  // The engine is only mounted once the session is known to be there.
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    // The world and the difficulty are picked on the profile: the engine's menu stays hidden.
    if (!chosen) {
      navigate(ROUTES.profile, { replace: true });
      return;
    }
    let live = true;
    void checkSession().then((reply) => {
      if (!live) return;
      if (!reply.ok && reply.error === "unauthorized") signInAgain();
      // An unreachable API still opens the frame: the first click shows its error.
      else setSignedIn(true);
    });
    return () => {
      live = false;
    };
    // Read once: a new choice is a new page load.
  }, []);

  // Every game of the page is the one chosen: a ranked game stays ranked after a game over.
  const isRanked = ({ world, difficulty }: EngineGame) =>
    chosen?.ranked === true && SITE_WORLDS[world] === "limbes" && difficulty === chosen.difficulty;
  const games = useServerGames(async (game: EngineGame) => {
    const reply = await startGame({
      world: SITE_WORLDS[game.world],
      difficulty: game.difficulty,
      ranked: isRanked(game),
    });
    if (!reply.ok && reply.error === "unauthorized") signInAgain();
    return reply;
  });
  const tables = useScoreTables(games.replayed, isRanked);
  const settings = useAccountSettings();

  if (!chosen) return null;
  const start: GameStart = { world: ENGINE_WORLDS[chosen.world], difficulty: chosen.difficulty };

  return (
    <PageLayout
      title={t.play.title}
      footer={false}
      actions={
        <Link className="btn btn-secondary" to={ROUTES.profile}>
          <span aria-hidden="true">←</span> {t.nav.backToProfile}
        </Link>
      }
    >
      <div className="play">
        {signedIn && (
          <GameFrame
            game={{
              start,
              newSeed: games.newSeed,
              onGameEnd: games.onGameEnd,
              loadScoreTables: tables.loadScoreTables,
              ...settings,
            }}
            info={
              <>
                <span>{chosen.ranked ? t.play.ranked : worldName(chosen.world)}</span>
                <span className="muted play-mode">{difficultyName(chosen.difficulty)}</span>
                <GameOutcomeLine outcome={games.outcome} />
              </>
            }
          />
        )}
      </div>
    </PageLayout>
  );
}
