import { PASSWORD_MIN, PSEUDO_MAX, PSEUDO_MIN } from "@brick-blaster/contracts";
import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { BACKUP_RETENTION_DAYS } from "./legalInfo";
import { ContactEmail, LegalPage, LegalSection } from "./LegalPage";

/** Translation of Terms.tsx: change both together. */
export function TermsEn() {
  return (
    <LegalPage title="Terms of use">
      <LegalSection title="Purpose and access">
        <p>
          Brick Blaster Remastered is an unofficial, non-commercial remake of a 1999 game. The site
          lets you play it for free in your browser, keep your stats and appear in a leaderboard. No
          ads, nothing to buy.
        </p>
        <p>
          Using the site means accepting these terms. By creating an account, you accept them
          expressly.
        </p>
      </LegalSection>

      <LegalSection title="Your account">
        <ul>
          <li>
            One account per person, created with a valid email address that belongs to you. It is
            verified through a link before your first sign-in.
          </li>
          <li>
            Your password (at least {PASSWORD_MIN} characters) is personal: do not share it.
            Anything done with your account is deemed to be done by you.
          </li>
          <li>
            There is no minimum age. If you are a minor, ask a parent for permission before signing
            up.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Username, avatar and code of conduct">
        <p>
          When you sign up, the site gives you a provisional username (“Joueur” followed by a
          number), which you can change in your profile. A username is {PSEUDO_MIN} to {PSEUDO_MAX}{" "}
          characters long (unaccented letters, digits, spaces and simple punctuation) and must be
          free, regardless of upper or lower case. The pattern “Joueur” followed by digits is
          reserved for provisional usernames. An automatic filter rejects common insults. The avatar
          is picked from a predefined gallery.
        </p>
        <p>Your username is public. It must not:</p>
        <ul>
          <li>be insulting, hateful, discriminatory, violent or sexual;</li>
          <li>impersonate another person, another player or the publisher;</li>
          <li>be used for advertising or contain contact details.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Trial game">
        <p>
          Without an account, you can play a trial game (Space world, medium difficulty). Its score
          is kept for 24 hours: if you create an account in the meantime, it is added to your
          scores.
        </p>
      </LegalSection>

      <LegalSection title="Scores, leaderboard and cheating">
        <p>
          Every game is replayed by the server from its inputs: only the result of that replay
          counts, and a score sent on its own is refused. Scores in the Limbo world make up a public
          leaderboard (username, avatar, best score, rank, number of games).
        </p>
        <p>The following are forbidden:</p>
        <ul>
          <li>
            cheating in any form: automation tools, forged or altered game logs, deliberate use of a
            bug;
          </li>
          <li>any attempt to attack, overload or get around the site's protections;</li>
          <li>creating several accounts to distort the leaderboard.</li>
        </ul>
        <p>
          If you find a bug or a security flaw, report it to <ContactEmail /> instead of using it.
        </p>
      </LegalSection>

      <LegalSection title="Sanctions">
        <p>
          If these terms are breached, the publisher may, depending on how serious it is, replace
          your username with a provisional one, remove one or more scores, or delete your account.
          In case of cheating or obvious abuse, this may be done without notice. You can dispute a
          decision by writing to <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection title="Deleting your account">
        <p>
          You can delete your account at any time from your profile (Account, then “Delete my
          account”). Your account, games, stats and scores are erased immediately, then from the
          backups within {BACKUP_RETENTION_DAYS} days.
        </p>
        <p>
          An account left unused for 3 years is deleted the same way. An email warns you one month
          before: signing in is enough to keep it.
        </p>
      </LegalSection>

      <LegalSection title="Intellectual property">
        <p>
          The game, its name, graphics, sounds, music and levels belong to their authors (see the{" "}
          <Link className="link" to={ROUTES.legal}>
            legal notice
          </Link>
          ). Playing on the site gives you no rights over them.
        </p>
      </LegalSection>

      <LegalSection title="Availability and liability">
        <p>
          The site is a free, personal project, provided as is. It may be interrupted, changed or
          closed at any time, without notice or compensation. Scores and the leaderboard may be
          reset, for example when the game's rules or graphics change. The game requires a computer
          with a mouse or a touchpad.
        </p>
        <p>
          The publisher does their best to keep the site working and secure, but cannot guarantee
          that there will be no bugs or data loss.
        </p>
      </LegalSection>

      <LegalSection title="Personal data">
        <p>
          How your data is handled is described in the{" "}
          <Link className="link" to={ROUTES.privacy}>
            privacy policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="Changes to these terms">
        <p>
          These terms may change along with the site. The date of the last update is shown at the
          top of the page, and any significant change is announced on the site. Continuing to use
          the site after a change means accepting the new version.
        </p>
      </LegalSection>

      <LegalSection title="Applicable law and contact">
        <p>
          These terms are governed by French law. For any question or disagreement, first write to{" "}
          <ContactEmail />: an amicable solution will be sought before any other step.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
