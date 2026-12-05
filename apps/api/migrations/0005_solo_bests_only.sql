-- The solo best scores leave out ranked games, which belong to the Limbes leaderboard only
-- (docs/merise.md, section 6, RG7). Rebuilt from the games: the earlier rule counted them.
DELETE FROM player_bests;

INSERT INTO player_bests (user_id, world, difficulty, best_score)
  SELECT user_id, world, difficulty, MAX(score)
  FROM games
  WHERE user_id IS NOT NULL AND ranked = FALSE AND status IN ('game_over', 'finished')
  GROUP BY user_id, world, difficulty;
