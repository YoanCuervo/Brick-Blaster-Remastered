export interface Release {
  /** Same as the root package.json and the git tag, without the « v ». */
  version: string;
  /** Release day, as shown: « 11 décembre 2026 ». */
  date: string;
  added: readonly string[];
  fixed: readonly string[];
}

/**
 * Newest first. Only what a player feels while playing (« Version anglaise disponible »):
 * no infrastructure, emails, legal pages or minor site fixes.
 */
export const RELEASES: readonly Release[] = [
  {
    version: "2.0.1",
    date: "11 décembre 2026",
    added: [
      "Le jeu se télécharge pour Windows depuis le profil, avec le mode coop.",
      "Possibilité désormais de mettre le jeu en pause en appuyant sur la touche P.",
    ],
    fixed: [],
  },
  {
    version: "2.0.0",
    date: "7 décembre 2026",
    added: [
      "Le site ouvre : Brick Blaster Remastered se joue dans le navigateur, dans les mondes Espace, Arcade et Limbes.",
      "Comptes joueurs : pseudo, avatar, stats, meilleurs scores et dernières parties sur le profil.",
      "Partie classée dans les Limbes, avec un classement par difficulté.",
      "Volume, sensibilité et autres réglages suivent ton compte.",
    ],
    fixed: [],
  },
];

/** The page shows the latest releases only; older ones sit behind the « Historique » button. */
export const SHOWN_RELEASES = 2;

export function splitReleases(releases: readonly Release[]): {
  latest: readonly Release[];
  older: readonly Release[];
} {
  return {
    latest: releases.slice(0, SHOWN_RELEASES),
    older: releases.slice(SHOWN_RELEASES),
  };
}
