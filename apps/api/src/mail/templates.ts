import type { Language } from "@brick-blaster/contracts";
import type { Mail } from "./mailer";

/** The emails of the account flow, in plain text and in HTML, in the account's language. */

const escape = (text: string): string => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Served by the website at a fixed path (apps/web/vite.config.ts). */
export const LOGO_PATH = "/email/logo.png";

/** What every email of one language shares. */
const FRAME: Record<
  Language,
  { signature: string[]; fallback: string; labelSeparator: string; locale: string }
> = {
  fr: {
    signature: ["À très vite sur le terrain,", "L'équipe Brick Blaster"],
    fallback: "Le bouton ne marche pas ? Copie ce lien dans ton navigateur :",
    // French typography puts a space before a colon.
    labelSeparator: " : ",
    locale: "fr-FR",
  },
  en: {
    signature: ["See you on the field soon,", "The Brick Blaster team"],
    fallback: "Button not working? Copy this link into your browser:",
    labelSeparator: ": ",
    locale: "en-GB",
  },
};

// Mail clients ignore stylesheets and web fonts: tables, inline styles and system fonts only.
const FONT = "font-family:Arial,Helvetica,sans-serif";
const COLORS = {
  page: "#0b0b0b",
  card: "#151515",
  border: "#3a3a3a",
  text: "#e8e8e8",
  muted: "#a0a0a0",
  button: "#315edb",
  link: "#f7972f",
};

interface Button {
  url: string;
  label: string;
}

interface Content {
  subject: string;
  heading: string;
  /** Paragraphs before the button. */
  intro: string[];
  button?: Button;
  /** Paragraphs after the button, in smaller type. */
  outro: string[];
  /** Other links, shown under the outro. */
  links?: Button[];
}

function mail(language: Language, to: string, siteUrl: string, content: Content): Mail {
  const { subject, heading, intro, button, outro, links = [] } = content;
  const { signature, fallback, labelSeparator } = FRAME[language];

  const text = [
    heading,
    "",
    ...intro,
    ...(button ? ["", `${button.label}${labelSeparator}${button.url}`] : []),
    "",
    ...outro,
    ...links.map((link) => `${link.label}${labelSeparator}${link.url}`),
    "",
    ...signature,
  ].join("\n");

  const paragraph = (line: string, size: number, color: string) =>
    `<p style="margin:0 0 16px;${FONT};font-size:${size}px;line-height:1.5;color:${color}">${escape(line)}</p>`;
  const anchor = (link: Button) =>
    `<a href="${escape(link.url)}" style="color:${COLORS.link};text-decoration:underline">${escape(link.label)}</a>`;

  const buttonHtml = button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px">` +
      `<tr><td style="background:${COLORS.button}">` +
      `<a href="${escape(button.url)}" style="display:inline-block;padding:14px 28px;${FONT};font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none">${escape(button.label)}</a>` +
      `</td></tr></table>` +
      paragraph(fallback, 12, COLORS.muted) +
      `<p style="margin:-8px 0 24px;${FONT};font-size:12px;line-height:1.5;word-break:break-all">${anchor({ url: button.url, label: button.url })}</p>`
    : "";

  const body =
    `<h1 style="margin:0 0 16px;${FONT};font-size:24px;line-height:1.3;color:#ffffff">${escape(heading)}</h1>` +
    intro.map((line) => paragraph(line, 16, COLORS.text)).join("") +
    buttonHtml +
    outro.map((line) => paragraph(line, 14, COLORS.muted)).join("") +
    links
      .map((link) => `<p style="margin:0 0 12px;${FONT};font-size:14px">${anchor(link)}</p>`)
      .join("") +
    `<p style="margin:24px 0 0;${FONT};font-size:14px;line-height:1.5;color:${COLORS.text}">` +
    signature.map(escape).join("<br>") +
    `</p>`;

  const html =
    `<!doctype html><html lang="${language}"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>` +
    `<body style="margin:0;padding:0;background:${COLORS.page}">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.page}">` +
    `<tr><td align="center" style="padding:32px 16px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">` +
    `<tr><td align="center" style="padding:0 0 24px">` +
    `<img src="${escape(siteUrl + LOGO_PATH)}" width="240" alt="Brick Blaster Remastered" style="display:block;width:240px;max-width:100%;height:auto;border:0;${FONT};font-size:20px;font-weight:bold;color:#ffffff">` +
    `</td></tr>` +
    `<tr><td style="padding:32px;background:${COLORS.card};border:1px solid ${COLORS.border}">${body}</td></tr>` +
    `</table></td></tr></table></body></html>`;

  return { to, subject, text, html };
}

export const verifyEmailMail = (
  language: Language,
  to: string,
  url: string,
  siteUrl: string,
): Mail =>
  mail(
    language,
    to,
    siteUrl,
    language === "en"
      ? {
          subject: "Welcome to Brick Blaster! Confirm your address",
          heading: "Hi, and welcome!",
          intro: [
            "Your account is almost ready. Confirm your address to keep your scores, follow your stats and climb the Limbo leaderboard.",
          ],
          button: { url, label: "Confirm my address" },
          outro: [
            "The link is valid for 24 hours. If you did not create an account, just ignore this email: without confirmation, it will be deleted.",
          ],
        }
      : {
          subject: "Bienvenue dans Brick Blaster ! Confirme ton adresse",
          heading: "Salut et bienvenue !",
          intro: [
            "Ton compte est presque prêt. Confirme ton adresse pour garder tes scores, suivre tes stats et grimper au classement des Limbes.",
          ],
          button: { url, label: "Confirmer mon adresse" },
          outro: [
            "Le lien est valable 24 heures. Si tu n'as pas créé de compte, ignore simplement cet email : sans confirmation, il sera supprimé.",
          ],
        },
  );

/** Sent instead of a new account when the address already has one: the site says nothing. */
export const alreadyRegisteredMail = (
  language: Language,
  to: string,
  signInUrl: string,
  resetUrl: string,
  siteUrl: string,
): Mail =>
  mail(
    language,
    to,
    siteUrl,
    language === "en"
      ? {
          subject: "You already have a Brick Blaster account",
          heading: "Good to see you again!",
          intro: [
            "Someone, probably you, tried to create an account with this address. Good news: you already have one, and it is waiting for you.",
          ],
          button: { url: signInUrl, label: "Sign me in" },
          outro: ["If it was not you, ignore this email: your account has not changed."],
          links: [{ url: resetUrl, label: "Forgot your password?" }],
        }
      : {
          subject: "Tu as déjà un compte Brick Blaster",
          heading: "Content de te revoir !",
          intro: [
            "Quelqu'un, sans doute toi, a voulu créer un compte avec cette adresse. Bonne nouvelle : tu en as déjà un, il t'attend.",
          ],
          button: { url: signInUrl, label: "Me connecter" },
          outro: ["Si ce n'était pas toi, ignore cet email : ton compte n'a pas changé."],
          links: [{ url: resetUrl, label: "Mot de passe oublié ?" }],
        },
  );

export const resetPasswordMail = (
  language: Language,
  to: string,
  url: string,
  siteUrl: string,
): Mail =>
  mail(
    language,
    to,
    siteUrl,
    language === "en"
      ? {
          subject: "Choose a new password",
          heading: "Don't panic!",
          intro: [
            "You asked to change the password of your Brick Blaster account. Choose a new one and pick up the game where you left it.",
          ],
          button: { url, label: "Choose a new password" },
          outro: [
            "The link is valid for 1 hour and works only once. If you did not ask for anything, ignore this email: your password stays the same.",
          ],
        }
      : {
          subject: "Choisis un nouveau mot de passe",
          heading: "Pas de panique !",
          intro: [
            "Tu as demandé à changer le mot de passe de ton compte Brick Blaster. Choisis-en un nouveau et reprends la partie là où tu l'as laissée.",
          ],
          button: { url, label: "Choisir un nouveau mot de passe" },
          outro: [
            "Le lien est valable 1 heure et ne sert qu'une fois. Si tu n'as rien demandé, ignore cet email : ton mot de passe reste le même.",
          ],
        },
  );

/** The date of the deletion on French time, in words: "22 décembre 2026", "22 December 2026". */
export const deletionDate = (language: Language, date: Date): string =>
  date.toLocaleDateString(FRAME[language].locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  });

/** Sent once, a month before an account unused for 3 years is deleted (src/cleanup.ts). */
export const inactiveAccountMail = (
  language: Language,
  to: string,
  deleteOn: Date,
  signInUrl: string,
  siteUrl: string,
): Mail => {
  const date = deletionDate(language, deleteOn);
  return mail(
    language,
    to,
    siteUrl,
    language === "en"
      ? {
          subject: `Your Brick Blaster account will be deleted on ${date}`,
          heading: "Your account is still waiting for you!",
          intro: [
            "Your Brick Blaster account has not been used for almost 3 years. So as not to keep your data for no reason, accounts unused for 3 years are deleted.",
            `If you do not sign in by ${date}, your account will be erased along with your games, stats and scores.`,
          ],
          button: { url: signInUrl, label: "Sign me in" },
          outro: [
            "Signing in once is enough to keep your account. If you no longer want it, you have nothing to do: it will disappear on that date.",
          ],
        }
      : {
          subject: `Ton compte Brick Blaster sera supprimé le ${date}`,
          heading: "Ton compte t'attend encore !",
          intro: [
            "Ton compte Brick Blaster n'a pas servi depuis bientôt 3 ans. Pour ne pas garder tes données sans raison, les comptes inutilisés pendant 3 ans sont supprimés.",
            `Sans connexion de ta part d'ici le ${date}, ton compte sera effacé avec tes parties, tes stats et tes scores.`,
          ],
          button: { url: signInUrl, label: "Me connecter" },
          outro: [
            "Une connexion suffit pour garder ton compte. Si tu n'en veux plus, tu n'as rien à faire : il disparaîtra à cette date.",
          ],
        },
  );
};
