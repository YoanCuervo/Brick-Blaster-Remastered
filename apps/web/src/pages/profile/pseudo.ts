import { PSEUDO_MAX, PSEUDO_MIN, RESERVED_PSEUDO, isValidPseudo } from "@brick-blaster/contracts";
import { t } from "../../i18n/language";

/** Client-side pseudo checks, for quick feedback: the API validates the pseudo again. */

export { PSEUDO_MAX, PSEUDO_MIN };

export function checkPseudo(pseudo: string): string | null {
  const texts = t().profile;
  if (pseudo.length < PSEUDO_MIN) return texts.pseudoTooShort(PSEUDO_MIN);
  if (!isValidPseudo(pseudo)) return texts.pseudoFormat;
  if (RESERVED_PSEUDO.test(pseudo)) return texts.pseudoReserved;
  return null;
}
