import { PASSWORD_MIN, isValidEmail, isValidPassword } from "@brick-blaster/contracts";
import { t } from "../../i18n/language";

/** Client-side checks only, for quick feedback: the API validates every field again. */

/** The password rule, under the field and as its error. */
export const passwordRule = (): string => t().account.passwordRule(PASSWORD_MIN);

export function checkEmail(value: string): string | null {
  return isValidEmail(value.trim()) ? null : t().account.invalidEmail;
}

export function checkPassword(value: string): string | null {
  return isValidPassword(value) ? null : passwordRule();
}

export function checkConfirmation(password: string, confirmation: string): string | null {
  return password === confirmation ? null : t().account.passwordMismatch;
}

/** Moves the focus to the first field in error, in the order of `ids`. */
export function focusFirstError(ids: readonly string[], errors: Record<string, string | null>) {
  const first = ids.find((id) => errors[id]);
  if (first) document.getElementById(first)?.focus();
}
