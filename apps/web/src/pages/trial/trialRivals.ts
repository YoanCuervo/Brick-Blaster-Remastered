export interface ScoreRow {
  name: string;
  score: number;
}

/**
 * Invented rivals, so the trial table looks played and gives the player a score to beat. The
 * first one, always above the player, is a dedication: keep its name.
 */
const RIVALS = ["ALAIN45", "PIXELKID", "MEGABRICK", "ZORGLUB", "RETROFAN"] as const;
/** The rivals below the player, as shares of the player's score. */
const BELOW = [0.8, 0.6, 0.4, 0.2] as const;

/**
 * The trial table, scaled on the player's score so that they always enter second: one rival
 * to beat above, the others below (a tie goes above the existing entry, as in the game, 0x408C24).
 */
export function trialRivals(score: number): { above: ScoreRow; below: ScoreRow[] } {
  const [first, ...others] = RIVALS;
  const above = { name: first, score: Math.ceil(Math.max(score * 1.5, score + 1000) / 50) * 50 };
  const below = others.map((name, i) => ({
    name,
    score: Math.floor((score * BELOW[i]!) / 10) * 10,
  }));
  return { above, below };
}
