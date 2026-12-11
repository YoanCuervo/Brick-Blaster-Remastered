import { useState, type FormEvent } from "react";
import { requestPasswordReset } from "../../api/account";
import { AuthLayout } from "../../components/AuthLayout";
import { ACCOUNT_ART } from "../../components/levelArt";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/language";
import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { PrivacyNote } from "./PrivacyNote";
import { checkEmail } from "./validation";

export function ForgotPassword() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const emailError = submitted ? checkEmail(email) : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setSubmitted(true);
    setSent(false);
    if (checkEmail(email)) {
      document.getElementById("forgot-email")?.focus();
      return;
    }
    setPending(true);
    setFailed(false);
    const reply = await requestPasswordReset(email.trim());
    setPending(false);
    if (reply.ok) setSent(true);
    else setFailed(true);
  }

  return (
    <AuthLayout
      art={ACCOUNT_ART.forgotPassword}
      title={t.account.forgotTitle}
      lead={t.account.forgotLead}
    >
      <form noValidate onSubmit={(event) => void submit(event)}>
        <TextField
          id="forgot-email"
          label={t.account.email}
          type="email"
          autoComplete="email"
          placeholder={t.account.emailPlaceholder}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
        />
        <button className="btn btn-primary btn-lg" type="submit" aria-busy={pending}>
          {t.account.sendLink}
        </button>
        {sent && (
          <p className="alert alert-success" role="status">
            {t.account.forgotSent}
          </p>
        )}
        {failed && (
          <p className="alert alert-danger" role="alert">
            {t.errors.generic}
          </p>
        )}
      </form>
      <Link className="link auth-back" to={ROUTES.signIn}>
        {t.account.backToSignIn}
      </Link>
      <PrivacyNote />
    </AuthLayout>
  );
}
