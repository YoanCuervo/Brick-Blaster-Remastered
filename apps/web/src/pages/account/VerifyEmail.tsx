import { useEffect, useState } from "react";
import { verifyEmail } from "../../api/account";
import { AuthLayout } from "../../components/AuthLayout";
import { ACCOUNT_ART } from "../../components/levelArt";
import { useT } from "../../i18n/language";
import { Link } from "../../router";
import { ROUTES } from "../../routes";

type State = "pending" | "done" | "invalid" | "error";

/** Target of the link in the verification email: « /verification-email?token=… ». */
export function VerifyEmail() {
  const t = useT();
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") ?? "");
  const [state, setState] = useState<State>(token === "" ? "invalid" : "pending");

  useEffect(() => {
    if (token === "") return;
    let live = true;
    void verifyEmail(token).then((reply) => {
      if (!live) return;
      if (reply.ok) setState("done");
      // A malformed token fails the API's schema before any lookup: as dead as an expired one.
      else if (reply.error === "invalid_token" || reply.error === "bad_request") {
        setState("invalid");
      } else setState("error");
    });
    return () => {
      live = false;
    };
  }, [token]);

  return (
    <AuthLayout
      art={ACCOUNT_ART.verifyEmail}
      title={t.account.verifyTitle}
      lead={t.account.verifyLead}
    >
      {state === "pending" && (
        <p className="muted" role="status" aria-busy="true">
          {t.account.verifyPending}
        </p>
      )}
      {state === "done" && (
        <>
          <p className="alert alert-success" role="status">
            {t.account.verifyDone}
          </p>
          <Link className="btn btn-primary btn-lg" to={ROUTES.signIn}>
            {t.nav.signIn}
          </Link>
        </>
      )}
      {state === "invalid" && (
        <>
          <p className="alert alert-danger" role="alert">
            {t.account.linkExpiredSignIn}
          </p>
          <Link className="btn btn-primary btn-lg" to={ROUTES.signIn}>
            {t.account.goToSignIn}
          </Link>
        </>
      )}
      {state === "error" && (
        <p className="alert alert-danger" role="alert">
          {t.errors.generic}
        </p>
      )}
    </AuthLayout>
  );
}
