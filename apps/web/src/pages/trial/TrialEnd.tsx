import { useT } from "../../i18n/language";
import { Laurel } from "../leaderboard/Laurel";
import "../leaderboard/Leaderboard.css";
import { difficultyName, formatScore, worldName } from "../profile/format";
import { trialRivals, type ScoreRow } from "./trialRivals";

const PODIUM = ["lb-gold", "lb-silver", "lb-bronze"] as const;

function RankCell({ rank }: { rank: number }) {
  return <td className="lb-rank">{rank <= PODIUM.length ? <Laurel rank={rank} /> : rank}</td>;
}

interface TrialEndProps {
  /** The server's score for the trial game. */
  score: number;
  /** The score enters a table only after sign-up (docs/cadrage.md, Parcours, Essayer). */
  onSubmit: () => void;
}

/** The trial's table, in the look of the Limbes leaderboard. */
export function TrialEnd({ score, onSubmit }: TrialEndProps) {
  const t = useT();
  const { above, below } = trialRivals(score);

  const rivalRow = (row: ScoreRow, rank: number) => (
    <tr key={rank} className={PODIUM[rank - 1]}>
      <RankCell rank={rank} />
      <th scope="row">{row.name}</th>
      <td>{formatScore(row.score)}</td>
    </tr>
  );

  return (
    <section className="card trial-end" aria-labelledby="trial-end-title">
      <div className="trial-end-head">
        <p className="label label-gold">
          {worldName("espace")} · {difficultyName(1)}
        </p>
        <h1 id="trial-end-title" className="h2">
          {t.trial.endTitle}
        </h1>
        <p className="muted" style={{ margin: 0 }}>
          {t.trial.endBefore}
          <strong className="gold">{t.trial.endRank}</strong>
          {t.trial.endAfter}
        </p>
      </div>
      <table className="lb trial-end-table">
        <thead>
          <tr>
            <th scope="col">{t.trial.rankColumn}</th>
            <th scope="col">{t.trial.playerColumn}</th>
            <th scope="col">{t.trial.scoreColumn}</th>
          </tr>
        </thead>
        <tbody>
          {rivalRow(above, 1)}
          <tr className="trial-end-me">
            <RankCell rank={2} />
            {/* A table names the account's pseudo, which the trial player does not have yet. */}
            <th scope="row">
              {t.trial.you}
              <span className="trial-end-tag">{t.trial.unsaved}</span>
            </th>
            <td>{formatScore(score)}</td>
          </tr>
          {below.map((row, i) => rivalRow(row, i + 3))}
        </tbody>
      </table>
      <button className="btn btn-primary btn-lg trial-end-submit" type="button" onClick={onSubmit}>
        {t.trial.submit}
      </button>
    </section>
  );
}
