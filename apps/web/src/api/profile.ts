import {
  DELETE_CONFIRMATION,
  type AvatarBody,
  type ChangePasswordBody,
  type DeleteAccountBody,
  type Language,
  type LanguageBody,
  type Me,
  type PseudoBody,
} from "@brick-blaster/contracts";
import { setLanguage } from "../i18n/language";
import { request, type Reply } from "./http";

/** /api/me routes. Every one answers 401 `unauthorized` once the session is gone. */

/** Whether this page saw a live session: a language picked then is saved on the account. */
let signedIn = false;

/** The account's language becomes the site's: one language per account, whatever the device. */
export function adoptAccount(me: Me): Me {
  signedIn = true;
  setLanguage(me.language);
  return me;
}

/** The signed-in player, or null without a session (or when the API cannot be reached). */
export async function getMe(): Promise<Me | null> {
  const reply = await request<Me>("GET", "/me");
  return reply.ok ? adoptAccount(reply.data) : null;
}

/** GET /api/me as it is: tells a lost session (401) from an API that cannot be reached. */
export async function checkSession(): Promise<Reply<Me>> {
  const reply = await request<Me>("GET", "/me");
  if (reply.ok) adoptAccount(reply.data);
  return reply;
}

/** Switches the site, and the account too when signed in; the switch never waits for the API. */
export function chooseLanguage(language: Language): void {
  setLanguage(language);
  if (!signedIn) return;
  void request("PUT", "/me/language", { language } satisfies LanguageBody).then((reply) => {
    if (!reply.ok && reply.error === "unauthorized") signedIn = false;
  });
}

/** From the profile: the site switches once the account has the new language. */
export async function changeLanguage(language: Language): Promise<Reply<void>> {
  const reply = await request<void>("PUT", "/me/language", { language } satisfies LanguageBody);
  if (reply.ok) setLanguage(language);
  return reply;
}

export const changePseudo = (pseudo: string): Promise<Reply<void>> =>
  request("PUT", "/me/pseudo", { pseudo } satisfies PseudoBody);

export const changeAvatar = (avatar: number): Promise<Reply<void>> =>
  request("PUT", "/me/avatar", { avatar } satisfies AvatarBody);

export const changePassword = (body: ChangePasswordBody): Promise<Reply<void>> =>
  request("PUT", "/me/password", body);

export async function deleteAccount(): Promise<Reply<void>> {
  const reply = await request<void>("DELETE", "/me", {
    confirm: DELETE_CONFIRMATION,
  } satisfies DeleteAccountBody);
  if (reply.ok) signedIn = false;
  return reply;
}

export async function signOut(): Promise<Reply<void>> {
  signedIn = false;
  return request("POST", "/auth/sign-out");
}
