import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { BACKUP_RETENTION_DAYS, SERVER_LOG_RETENTION_DAYS } from "./legalInfo";
import { ContactEmail, LegalPage, LegalSection } from "./LegalPage";

/** Translation of PrivacyPolicy.tsx: change both together. */

interface Row {
  data: string;
  purpose: string;
  basis: string;
  kept: string;
}

const CONTRACT = "Performance of the contract (art. 6.1.b)";
const SECURITY = "Legitimate interest: the site's security (art. 6.1.f)";
const FAIR_PLAY = "Legitimate interest: a cheat-free leaderboard (art. 6.1.f)";
const ACCOUNT_LIFE =
  "Until the account is deleted, or after 3 years without use (an email warns you one month before)";

const ROWS: Row[] = [
  {
    data: "Email address",
    purpose:
      "Create the account, sign you in, send you the verification link and the password reset link",
    basis: CONTRACT,
    kept: `${ACCOUNT_LIFE}. An account whose email was never verified is deleted after 7 days.`,
  },
  {
    data: "Password hash",
    purpose: "Check your password when you sign in. The password itself is never stored.",
    basis: CONTRACT,
    kept: ACCOUNT_LIFE,
  },
  {
    data: "Username and avatar",
    purpose: "Identify you in your profile and in the leaderboard",
    basis: CONTRACT,
    kept: ACCOUNT_LIFE,
  },
  {
    data: "Language (French or English)",
    purpose: "Show you the site and send you emails in your language",
    basis: CONTRACT,
    kept: ACCOUNT_LIFE,
  },
  {
    data: "Game settings (music volume, mouse sensitivity)",
    purpose: "Get your settings back on every device",
    basis: CONTRACT,
    kept: ACCOUNT_LIFE,
  },
  {
    data: "Games: world, difficulty, score, level reached, duration, bricks broken, lives lost, dates",
    purpose: "Your stats, your best scores and the leaderboard",
    basis: CONTRACT,
    kept: `${ACCOUNT_LIFE}. A game started but never finished is erased after 12 hours.`,
  },
  {
    data: "Log of a game's actions (seed and inputs, with no other data)",
    purpose: "Replay the game on the server to check its score",
    basis: FAIR_PLAY,
    kept: "Not kept after the check, except for the 1,000 best scores of the Limbo leaderboard at each difficulty, kept as long as they stay in it",
  },
  {
    data: "Sign-in session (random identifier, of which only the hash is stored)",
    purpose: "Keep you signed in",
    basis: CONTRACT,
    kept: "7 days without a visit, 30 days at most, renewed when you start a game in its last 24 hours",
  },
  {
    data: "Links sent by email (only their hash is stored)",
    purpose: "Verify your email, reset your password",
    basis: CONTRACT,
    kept: "24 hours for verification, 1 hour for reset; a link works only once",
  },
  {
    data: "Failed sign-ins (tied to the hash of the email entered)",
    purpose: "Slow down password guessing",
    basis: SECURITY,
    kept: "24 hours after the last attempt",
  },
  {
    data: "Trial game without an account (random identifier and game result)",
    purpose: "Let you try the game, then add your score if you create an account",
    basis: CONTRACT,
    kept: "24 hours, or tied to your account if you sign up in the meantime",
  },
  {
    data: "IP address",
    purpose:
      "Limit the number of requests per minute on sign-up, sign-in, forgotten password and game submission",
    basis: SECURITY,
    kept: "Kept in memory for 2 minutes at most, never written to the database",
  },
  {
    data: "Server technical logs: date, address and result of requests (which may contain a game identifier or a username), errors; no IP address, email or password",
    purpose: "Monitor that the server works properly and fix errors",
    basis: SECURITY,
    kept: `${SERVER_LOG_RETENTION_DAYS} days at most`,
  },
];

export function PrivacyPolicyEn() {
  return (
    <LegalPage title="Privacy policy">
      <LegalSection title="Who handles your data">
        <p>
          The data controller is the site's publisher, a private individual (see the{" "}
          <Link className="link" to={ROUTES.legal}>
            legal notice
          </Link>
          ). For any question about your data: <ContactEmail />.
        </p>
        <p>
          The site only collects what it needs to let you play and to keep your stats and the
          leaderboard. No ads, no audience measurement, no social network, no data sold or lent.
          Playing the trial needs no account.
        </p>
        <p>
          To create an account, your email and a password are required: without them, no account,
          but the trial game stays open. Your username is first given by the site (“Joueur” followed
          by a number), then you choose it in your profile. The avatar is optional. The other data
          in the table is produced by your use of the site.
        </p>
        <p>
          The contract named below as a legal basis is the{" "}
          <Link className="link" to={ROUTES.terms}>
            terms of use
          </Link>{" "}
          you accept when creating an account.
        </p>
      </LegalSection>

      <LegalSection title="The data, why, and for how long">
        <div className="legal-scroll">
          <table className="tbl legal-tbl">
            <caption className="sr-only">
              Data processed, purposes, legal bases and retention periods
            </caption>
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">What for</th>
                <th scope="col">Legal basis (GDPR)</th>
                <th scope="col">Retention</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.data}>
                  <th scope="row">{row.data}</th>
                  <td>{row.purpose}</td>
                  <td>{row.basis}</td>
                  <td>{row.kept}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Account data is copied every night into a backup, kept for {BACKUP_RETENTION_DAYS} days.
          After an account is deleted, its data therefore disappears from the backups within{" "}
          {BACKUP_RETENTION_DAYS} days at most.
        </p>
      </LegalSection>

      <LegalSection title="What is public">
        <p>
          As soon as you play a ranked game, your username, avatar, best ranked score, rank and
          number of ranked games appear in the Limbo leaderboard, visible to everyone. Your email is
          never shown or passed on to other players. Your other stats and the details of your games
          are visible only to you.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and local storage">
        <p>The site sets two cookies, both strictly necessary:</p>
        <ul>
          <li>
            <strong>__Host-sid</strong>: your sign-in session, 30 days at most, renewed when you
            start a game in its last 24 hours;
          </li>
          <li>
            <strong>__Host-trial</strong>: your trial game without an account, 24 hours.
          </li>
        </ul>
        <p>
          They only contain a random identifier, cannot be read by the pages or by another site, and
          are not used for any tracking. The browser also keeps, in its local storage, your
          settings, your language and the best scores table shown by the game. All of this is exempt
          from consent: that is why there is no cookie banner.
        </p>
        <p>
          The fonts and all the site's resources are served by the site itself: none is loaded from
          a third-party service.
        </p>
        <p>
          The Download for Windows button is a plain link to GitHub, which hosts the installer: by
          following it, you leave the site, and GitHub receives your IP address like any site you
          visit. The site sends it nothing.
        </p>
      </LegalSection>

      <LegalSection title="Service providers">
        <p>Only these providers process data on the site's behalf:</p>
        <ul>
          <li>
            <strong>OVH SAS</strong> (France): hosting of the server, the database and its nightly
            backups, in France.
          </li>
          <li>
            <strong>Backblaze, Inc.</strong> (United States): off-server copy of the nightly
            backups, stored in a data centre in the European Union. Each backup is encrypted before
            it is sent: Backblaze does not hold the key and cannot read its content.
          </li>
          <li>
            <strong>Brevo</strong> (France): sending of the verification and password reset emails.
            Brevo receives your email address and the email's content; its data is hosted in the
            European Union.
          </li>
          <li>
            <strong>Cloudflare, Inc.</strong> (United States): network placed in front of the server
            to protect it from attacks and speed up the site. Every request goes through it. Since
            it decrypts the HTTPS connection to filter attacks, Cloudflare sees your IP address and
            the content of requests, including the email and password entered at sign-up or sign-in.
            This transfer outside the European Union is covered by Cloudflare's certification under
            the EU–US Data Privacy Framework and, failing that, by the European Commission's
            standard contractual clauses. Cloudflare also asks your browser to report errors
            connecting to the site (Network Error Logging): these technical reports contain the page
            address, the type of error and your IP address, and are used only by Cloudflare to
            monitor its network.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Security">
        <p>
          Encrypted connection (HTTPS), passwords hashed with scrypt, cookies restricted to the
          site, links and sessions stored as hashes, limits on sign-in attempts. Every score is
          replayed by the server: no score sent by a browser is trusted as is.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          You can access your data, have it corrected or erased, ask for its portability, object to
          processing based on legitimate interest or ask for it to be restricted, and give
          instructions on what happens to it after your death.
        </p>
        <ul>
          <li>
            Your username, avatar, password, language and settings can be changed in your profile.
          </li>
          <li>
            You can delete your account at any time from your profile (Account, then “Delete my
            account”). The account, your games, stats and scores are erased immediately, then from
            the backups within {BACKUP_RETENTION_DAYS} days.
          </li>
          <li>
            To get a copy of your data or receive it in a reusable format (portability), write to{" "}
            <ContactEmail /> from your account's address. The answer is sent only to that address,
            with your data in JSON format, within one month.
          </li>
          <li>
            For anything else (changing your email, a question), write to <ContactEmail />. You will
            get an answer within one month.
          </li>
        </ul>
        <p>
          If you believe your rights are not respected, you can lodge a complaint with the CNIL, the
          French data protection authority:{" "}
          <a className="link" href="https://www.cnil.fr/fr/plaintes" rel="noreferrer">
            cnil.fr/fr/plaintes
          </a>{" "}
          or by post, CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, France.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>This page changes with the site. The date of the last update is shown at the top.</p>
      </LegalSection>
    </LegalPage>
  );
}
