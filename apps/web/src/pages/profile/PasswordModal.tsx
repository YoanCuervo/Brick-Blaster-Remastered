import { useState, type FormEvent } from "react";
import { changePassword } from "../../api/profile";
import { Modal } from "../../components/Modal";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/language";
import {
  checkConfirmation,
  checkPassword,
  focusFirstError,
  passwordRule,
} from "../account/validation";
import { sessionLost } from "./session";

interface PasswordModalProps {
  open: boolean;
  onClose: () => void;
}

type Failure = "tooMany" | "generic";

const ORDER = ["password-current", "password-new", "password-confirmation"] as const;

export function PasswordModal({ open, onClose }: PasswordModalProps) {
  const t = useT();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [wrongCurrent, setWrongCurrent] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [done, setDone] = useState(false);

  const errors: Record<string, string | null> = {
    "password-current": current === "" ? t.profile.enterCurrent : null,
    "password-new": checkPassword(next),
    "password-confirmation": checkConfirmation(next, confirmation),
  };
  const shown = (id: (typeof ORDER)[number]) => {
    if (id === "password-current" && wrongCurrent) return t.profile.wrongCurrent;
    return submitted ? errors[id] : null;
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setSubmitted(true);
    setFailure(null);
    if (ORDER.some((id) => errors[id])) {
      focusFirstError(ORDER, errors);
      return;
    }
    setPending(true);
    const reply = await changePassword({ currentPassword: current, newPassword: next });
    setPending(false);
    if (reply.ok) setDone(true);
    else if (reply.error === "invalid_credentials") {
      setWrongCurrent(true);
      document.getElementById("password-current")?.focus();
    } else if (reply.error === "too_many_requests") setFailure("tooMany");
    else if (!sessionLost(reply)) setFailure("generic");
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="password-title">
      <div className="modal-head">
        <h2 id="password-title" className="h2">
          {t.profile.changePassword}
        </h2>
        <button className="close" type="button" aria-label={t.common.close} onClick={onClose}>
          ×
        </button>
      </div>
      {done ? (
        <>
          <p className="alert alert-success" role="status">
            {t.profile.passwordChanged}
          </p>
          <div className="modal-actions">
            <button className="btn btn-primary" type="button" onClick={onClose}>
              {t.common.close}
            </button>
          </div>
        </>
      ) : (
        <form
          noValidate
          style={{ display: "flex", flexDirection: "column", gap: 20 }}
          onSubmit={(event) => void submit(event)}
        >
          <TextField
            id="password-current"
            label={t.account.currentPassword}
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(event) => {
              setCurrent(event.target.value);
              setWrongCurrent(false);
            }}
            error={shown("password-current")}
          />
          <TextField
            id="password-new"
            label={t.account.newPassword}
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            hint={passwordRule()}
            error={shown("password-new")}
          />
          <TextField
            id="password-confirmation"
            label={t.account.confirmPassword}
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            error={shown("password-confirmation")}
          />
          {failure && (
            <p className="alert alert-danger" role="alert">
              {failure === "tooMany" ? t.profile.tooManyAttempts : t.errors.generic}
            </p>
          )}
          <div className="modal-actions">
            <button className="btn btn-secondary" type="button" onClick={onClose}>
              {t.common.cancel}
            </button>
            <button className="btn btn-primary" type="submit" aria-busy={pending}>
              {t.common.save}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
