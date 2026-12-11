import { useT } from "../../i18n/language";
import { Link } from "../../router";
import { ROUTES } from "../../routes";

/** The line under the account forms; sign-up also names the terms of use. */
export function PrivacyNote({ terms = false }: { terms?: boolean }) {
  const t = useT();
  return (
    <p className="hint auth-center" style={{ margin: 0 }}>
      {terms && (
        <>
          {t.account.termsBefore}
          <Link className="link" to={ROUTES.terms}>
            {t.account.termsLink}
          </Link>
          .{" "}
        </>
      )}
      {t.account.privacyBefore}
      <Link className="link" to={ROUTES.privacy}>
        {t.account.privacyLink}
      </Link>
      .
    </p>
  );
}
