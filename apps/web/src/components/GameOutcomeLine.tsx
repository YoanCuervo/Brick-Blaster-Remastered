import { gameErrorMessage, isSessionLost } from "../api/games";
import type { GameOutcome } from "../hooks/useServerGames";
import { useT } from "../i18n/language";
import { formatScore } from "../pages/profile/format";
import { Link } from "../router";
import { signInUrl } from "../routes";

/** The server's verdict on the last game, in the bar under the frame. */
export function GameOutcomeLine({ outcome }: { outcome: GameOutcome | null }) {
  const t = useT();
  if (outcome === null) return null;
  if (outcome.state === "checking") {
    return (
      <span className="muted game-outcome" role="status">
        {t.game.checking}
      </span>
    );
  }
  if (outcome.state === "failed") {
    return (
      <span className="error game-outcome" role="alert">
        {gameErrorMessage(outcome.error)}
        {isSessionLost(outcome.error) && (
          <>
            {" "}
            <Link
              className="link"
              to={signInUrl(window.location.pathname + window.location.search)}
            >
              {t.nav.signIn}
            </Link>
          </>
        )}
      </span>
    );
  }
  const { kind, score, level, rank } = outcome.result;
  return (
    <span className="game-outcome" role="status">
      {kind === "left" ? (
        t.game.left
      ) : (
        <>
          {t.game.validated}
          <strong className="gold">{formatScore(score)}</strong>
          {t.game.level(level)}
          {rank !== null && t.game.rank(t.format.rank(rank))}
        </>
      )}
    </span>
  );
}
