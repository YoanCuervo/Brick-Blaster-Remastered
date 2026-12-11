import { Modal } from "../../components/Modal";
import type { Profile } from "@brick-blaster/contracts";
import { t as texts, useT } from "../../i18n/language";
import { BestScoresTable } from "./BestScoresTable";
import { difficultyName, formatDate, formatDuration, formatScore, worldName } from "./format";

interface StatsModalProps {
  open: boolean;
  profile: Profile;
  onClose: () => void;
}

/** The five counters, in the order of the stats modal. */
export function counterList(counters: Profile["counters"]) {
  const labels = texts().profile;
  return [
    { key: "games", label: labels.games, value: formatScore(counters.gamesPlayed) },
    { key: "time", label: labels.time, value: formatDuration(counters.playSeconds) },
    { key: "level", label: labels.maxLevel, value: formatScore(counters.maxLevel) },
    { key: "bricks", label: labels.bricks, value: formatScore(counters.bricksBroken) },
    { key: "lives", label: labels.lives, value: formatScore(counters.livesLost) },
  ];
}

export function StatsModal({ open, profile, onClose }: StatsModalProps) {
  const t = useT();
  return (
    <Modal open={open} onClose={onClose} labelledBy="stats-title" width={960}>
      <div className="modal-head">
        <h2 id="stats-title" className="h2">
          {t.profile.statsTitle}
        </h2>
        <button className="close" type="button" aria-label={t.common.close} onClick={onClose}>
          ×
        </button>
      </div>
      <dl className="stats-counters">
        {counterList(profile.counters).map((counter) => (
          <div key={counter.key} className="stat">
            <dt>{counter.label}</dt>
            <dd>{counter.value}</dd>
          </div>
        ))}
      </dl>
      <div className="stats-block">
        <p id="stats-best" className="label">
          {t.profile.bestByWorld}
        </p>
        <BestScoresTable best={profile.best} labelledBy="stats-best" />
      </div>
      <div className="stats-block">
        <p id="stats-games" className="label">
          {t.profile.recent}
        </p>
        {profile.games.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            {t.profile.noGames}
          </p>
        ) : (
          <table className="tbl" aria-labelledby="stats-games">
            <thead>
              <tr>
                <th scope="col">{t.profile.date}</th>
                <th scope="col">{t.profile.world}</th>
                <th scope="col">{t.profile.difficulty}</th>
                <th scope="col" className="num">
                  {t.profile.score}
                </th>
                <th scope="col" className="num">
                  {t.profile.levelReached}
                </th>
                <th scope="col" className="num">
                  {t.profile.duration}
                </th>
              </tr>
            </thead>
            <tbody>
              {profile.games.map((game) => (
                <tr key={game.playedAt}>
                  <td>{formatDate(game.playedAt)}</td>
                  <th scope="row">{worldName(game.world)}</th>
                  <td className="muted">{difficultyName(game.difficulty)}</td>
                  <td className="num">{formatScore(game.score)}</td>
                  <td className="num">{game.level}</td>
                  <td className="num">{formatDuration(game.durationSeconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Modal>
  );
}
