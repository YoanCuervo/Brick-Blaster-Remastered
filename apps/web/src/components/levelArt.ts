// Level starts captured with tools/level-art (640×480, website art), picked by the user.
import arcade01 from "../assets/art/arcade-01.webp";
import arcade07 from "../assets/art/arcade-07.webp";
import arcade29 from "../assets/art/arcade-29.webp";
import limbes18 from "../assets/art/limbes-18.webp";
import limbes45 from "../assets/art/limbes-45.webp";
import limbes49 from "../assets/art/limbes-49.webp";
import space20 from "../assets/art/space-20.webp";
import space37 from "../assets/art/space-37.webp";

export const HOME_ART = arcade01;

/** The profile's slideshow, shown in a random order. */
export const PROFILE_ART = [
  arcade01,
  arcade07,
  arcade29,
  space20,
  space37,
  limbes49,
  limbes45,
  limbes18,
] as const;

/** One image per account page. */
export const ACCOUNT_ART = {
  signIn: limbes49,
  signUp: limbes18,
  forgotPassword: space37,
  resetPassword: limbes45,
  verifyEmail: arcade07,
} as const;
