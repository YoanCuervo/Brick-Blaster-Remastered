import { useState, type FormEvent } from "react";
import { signUp } from "../../api/account";
import { AuthLayout } from "../../components/AuthLayout";
import { ACCOUNT_ART } from "../../components/levelArt";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/language";
import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { PrivacyNote } from "./PrivacyNote";
import {
  checkConfirmation,
  checkEmail,
  checkPassword,
  focusFirstError,
  passwordRule,
} from "./validation";
import { VerifyEmailModal } from "./VerifyEmailModal";

const ORDER = ["signup-email", "signup-password", "signup-confirmation"] as const;

export function SignUp() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const errors: Record<string, string | null> = {
    "signup-email": checkEmail(email),
    "signup-password": checkPassword(password),
    "signup-confirmation": checkConfirmation(password, confirmation),
  };
  // Errors stay hidden until the first submit, then follow the typing.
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
    const reply = await signUp({ email: email.trim(), password });
    setPending(false);
    if (reply.ok) setSentTo(email.trim());
    else setFailed(true);
  }

  return (
    <AuthLayout art={ACCOUNT_ART.signUp} title={t.account.signUpTitle} lead={t.account.signUpLead}>
      <form noValidate onSubmit={(event) => void submit(event)}>
        <TextField
          id="signup-email"
          label={t.account.email}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={shown("signup-email")}
        />
        <TextField
          id="signup-password"
          label={t.account.password}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          hint={passwordRule()}
          error={shown("signup-password")}
        />
        <TextField
          id="signup-confirmation"
          label={t.account.confirmPassword}
          type="password"
          autoComplete="new-password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          error={shown("signup-confirmation")}
        />
        <button className="btn btn-primary btn-lg" type="submit" aria-busy={pending}>
          {t.account.signUpSubmit}
        </button>
        {failed && (
          <p className="alert alert-danger" role="alert">
            {t.errors.generic}
          </p>
        )}
      </form>
      <p className="muted auth-small auth-center">
        {t.account.haveAccount}{" "}
        <Link className="link" to={ROUTES.signIn}>
          {t.nav.signIn}
        </Link>
      </p>
      <PrivacyNote terms />
      <VerifyEmailModal email={sentTo} />
    </AuthLayout>
  );
}
