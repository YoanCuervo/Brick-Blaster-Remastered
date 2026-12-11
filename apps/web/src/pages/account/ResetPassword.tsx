import { useState, type FormEvent } from "react";
import { resetPassword } from "../../api/account";
import { AuthLayout } from "../../components/AuthLayout";
import { ACCOUNT_ART } from "../../components/levelArt";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/language";
import { Link, navigate } from "../../router";
import { ROUTES } from "../../routes";
import { RESET_DONE_QUERY } from "./SignIn";
import { checkConfirmation, checkPassword, focusFirstError, passwordRule } from "./validation";

const ORDER = ["reset-password", "reset-confirmation"] as const;

export function ResetPassword() {
  const t = useT();
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [linkInvalid, setLinkInvalid] = useState(token === "");
  const [failed, setFailed] = useState(false);

  const errors: Record<string, string | null> = {
    "reset-password": checkPassword(password),
    "reset-confirmation": checkConfirmation(password, confirmation),
  };
  const shown = (id: (typeof ORDER)[number]) => (submitted ? errors[id] : null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setSubmitted(true);
    if (ORDER.some((id) => errors[id])) {
      focusFirstError(ORDER, errors);
      return;
    }
    setPending(true);
    setFailed(false);
    const reply = await resetPassword({ token, password });
    setPending(false);
    if (reply.ok) navigate(ROUTES.signIn + RESET_DONE_QUERY, { replace: true });
    // A malformed token fails the API's schema before any lookup: as dead as an expired one.
    else if (reply.error === "invalid_token" || reply.error === "bad_request") setLinkInvalid(true);
    else setFailed(true);
  }

  return (
    <AuthLayout
      art={ACCOUNT_ART.resetPassword}
      title={t.account.resetTitle}
      lead={t.account.resetLead}
    >
      {linkInvalid ? (
        <>
          <p className="alert alert-danger" role="alert">
            {t.account.linkExpired}
          </p>
          <Link className="link auth-back" to={ROUTES.forgotPassword}>
            {t.account.forgotTitle}
          </Link>
        </>
      ) : (
        <form noValidate onSubmit={(event) => void submit(event)}>
          <TextField
            id="reset-password"
            label={t.account.newPassword}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            hint={passwordRule()}
            error={shown("reset-password")}
          />
          <TextField
            id="reset-confirmation"
            label={t.account.confirmPassword}
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            error={shown("reset-confirmation")}
          />
          <button className="btn btn-primary btn-lg" type="submit" aria-busy={pending}>
            {t.common.save}
          </button>
          {failed && (
            <p className="alert alert-danger" role="alert">
              {t.errors.generic}
            </p>
          )}
        </form>
      )}
    </AuthLayout>
  );
}
