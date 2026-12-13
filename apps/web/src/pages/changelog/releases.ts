import type { Language } from "../../i18n/language";

/** One text in every language of the site. */
export type Localized = Readonly<Record<Language, string>>;

export interface Release {
  /** Same as the root package.json and the git tag, without the « v ». */
  version: string;
  /** Release day, « 2026-12-11 »: the page writes it in the reader's language. */
  date: string;
  added: readonly Localized[];
  fixed: readonly Localized[];
}

/**
 * Newest first. Only what a player feels while playing (« Version anglaise disponible »):
 * no infrastructure, emails, legal pages or minor site fixes.
 */
export const RELEASES: readonly Release[] = [
  {
    version: "2.1.1",
    date: "2026-12-13",
    added: [],
    fixed: [
      {
        fr: "Le plein écran s'adapte désormais à toutes les résolutions.",
        en: "Full screen now fits every resolution.",
      },
    ],
  },
  {
    version: "2.1.0",
    date: "2026-12-12",
    added: [
      {
        fr: "Le site et le jeu sont disponibles en anglais.",
        en: "The site and the game are available in English.",
      },
    ],
    fixed: [],
  },
  {
    version: "2.0.1",
    date: "2026-12-11",
    added: [
      {
        fr: "Le jeu se télécharge pour Windows depuis le profil, avec le mode coop.",
        en: "The game can be downloaded for Windows from the profile, with the co-op mode.",
      },
      {
        fr: "Possibilité désormais de mettre le jeu en pause en appuyant sur la touche P.",
        en: "The game can now be paused by pressing the P key.",
      },
    ],
    fixed: [],
  },
  {
    version: "2.0.0",
    date: "2026-12-07",
    added: [
      {
        fr: "Le site ouvre : Brick Blaster Remastered se joue dans le navigateur, dans les mondes Espace, Arcade et Limbes.",
        en: "The site opens: Brick Blaster Remastered is played in the browser, in the Space, Arcade and Limbo worlds.",
      },
      {
        fr: "Comptes joueurs : pseudo, avatar, stats, meilleurs scores et dernières parties sur le profil.",
        en: "Player accounts: username, avatar, stats, best scores and latest games on the profile.",
      },
      {
        fr: "Partie classée dans les Limbes, avec un classement par difficulté.",
        en: "Ranked games in Limbo, with a leaderboard for each difficulty.",
      },
      {
        fr: "Volume, sensibilité et autres réglages suivent ton compte.",
        en: "Volume, sensitivity and other settings follow your account.",
      },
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
