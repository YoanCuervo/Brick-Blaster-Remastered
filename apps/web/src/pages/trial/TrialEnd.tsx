import { Laurel } from "../leaderboard/Laurel";
import "../leaderboard/Leaderboard.css";
import { formatScore } from "../profile/format";
import { trialRivals, type ScoreRow } from "./trialRivals";

/** A table names the account's pseudo, which the trial player does not have yet. */
const PLAYER_NAME = "TOI";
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
        <p className="label label-gold">Espace · Moyen</p>
        <h1 id="trial-end-title" className="h2">
          Partie terminée
        </h1>
        <p className="muted" style={{ margin: 0 }}>
          Ton score entre à la <strong className="gold">2e place</strong>. Inscris-toi pour
          enregistrer ton score.
        </p>
      </div>
      <table className="lb trial-end-table">
        <thead>
          <tr>
            <th scope="col">Rang</th>
            <th scope="col">Joueur</th>
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {rivalRow(above, 1)}
          <tr className="trial-end-me">
            <RankCell rank={2} />
            <th scope="row">
              {PLAYER_NAME}
              <span className="trial-end-tag">non enregistré</span>
            </th>
            <td>{formatScore(score)}</td>
          </tr>
          {below.map((row, i) => rivalRow(row, i + 3))}
        </tbody>
      </table>
      <button className="btn btn-primary btn-lg trial-end-submit" type="button" onClick={onSubmit}>
        Enregistrer mon score
      </button>
    </section>
  );
}
