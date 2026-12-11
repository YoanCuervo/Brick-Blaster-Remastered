// Level starts captured with tools/level-art (640×480, website art), picked by the user. The
// game draws its "ready?" message in them: each level has one capture per language.
import type { Language } from "../i18n/language";
import arcade01 from "../assets/art/arcade-01.webp";
import arcade01En from "../assets/art/arcade-01.en.webp";
import arcade07 from "../assets/art/arcade-07.webp";
import arcade07En from "../assets/art/arcade-07.en.webp";
import arcade29 from "../assets/art/arcade-29.webp";
import arcade29En from "../assets/art/arcade-29.en.webp";
import limbes18 from "../assets/art/limbes-18.webp";
import limbes18En from "../assets/art/limbes-18.en.webp";
import limbes45 from "../assets/art/limbes-45.webp";
import limbes45En from "../assets/art/limbes-45.en.webp";
import limbes49 from "../assets/art/limbes-49.webp";
import limbes49En from "../assets/art/limbes-49.en.webp";
import space20 from "../assets/art/space-20.webp";
import space20En from "../assets/art/space-20.en.webp";
import space37 from "../assets/art/space-37.webp";
import space37En from "../assets/art/space-37.en.webp";

/** One level capture, in each language of the site. */
export type LevelArt = Readonly<Record<Language, string>>;

const ARCADE_01: LevelArt = { fr: arcade01, en: arcade01En };
const ARCADE_07: LevelArt = { fr: arcade07, en: arcade07En };
const ARCADE_29: LevelArt = { fr: arcade29, en: arcade29En };
const LIMBES_18: LevelArt = { fr: limbes18, en: limbes18En };
const LIMBES_45: LevelArt = { fr: limbes45, en: limbes45En };
const LIMBES_49: LevelArt = { fr: limbes49, en: limbes49En };
const SPACE_20: LevelArt = { fr: space20, en: space20En };
const SPACE_37: LevelArt = { fr: space37, en: space37En };

export const HOME_ART = ARCADE_01;

/** The profile's slideshow, shown in a random order. */
export const PROFILE_ART = [
  ARCADE_01,
  ARCADE_07,
  ARCADE_29,
  SPACE_20,
  SPACE_37,
  LIMBES_49,
  LIMBES_45,
  LIMBES_18,
] as const;

/** One image per account page. */
export const ACCOUNT_ART = {
  signIn: LIMBES_49,
  signUp: LIMBES_18,
  forgotPassword: SPACE_37,
  resetPassword: LIMBES_45,
  verifyEmail: ARCADE_07,
} as const;
