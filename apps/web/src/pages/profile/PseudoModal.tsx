import { useState, type FormEvent } from "react";
import { changePseudo } from "../../api/profile";
import { Modal } from "../../components/Modal";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/language";
import { PSEUDO_MAX, PSEUDO_MIN, checkPseudo } from "./pseudo";
import { sessionLost } from "./session";

interface PseudoModalProps {
  open: boolean;
  /** Current pseudo, or null while the provisional one is kept (the field starts empty). */
  pseudo: string | null;
  onClose: () => void;
  onSaved: (pseudo: string) => void;
}

export function PseudoModal({ open, pseudo, onClose, onSaved }: PseudoModalProps) {
  const t = useT();
  const [value, setValue] = useState(pseudo ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const next = value.trim();
    if (next === pseudo) {
      onClose();
      return;
    }
    const invalid = checkPseudo(next);
    if (invalid) {
      setError(invalid);
      document.getElementById("pseudo-input")?.focus();
      return;
    }
    setPending(true);
    const reply = await changePseudo(next);
    setPending(false);
    if (reply.ok) onSaved(next);
    else if (!sessionLost(reply)) {
      setError(
        reply.error === "pseudo_taken"
          ? t.profile.pseudoTaken
          : reply.error === "pseudo_refused"
            ? t.profile.pseudoRefused
            : t.errors.generic,
      );
      document.getElementById("pseudo-input")?.focus();
    }
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="pseudo-title" closeOnScrim={false}>
      <div className="modal-head">
        <h2 id="pseudo-title" className="h2">
          {t.profile.changePseudo}
        </h2>
        <button className="close" type="button" aria-label={t.common.close} onClick={onClose}>
          ×
        </button>
      </div>
      <form
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: 20 }}
        onSubmit={(event) => void submit(event)}
      >
        <TextField
          id="pseudo-input"
          label={t.profile.newPseudo}
          aside={
            <span className="hint" aria-hidden="true">
              {value.length} / {PSEUDO_MAX}
            </span>
          }
          hint={t.profile.pseudoHint(PSEUDO_MIN, PSEUDO_MAX)}
          error={error}
          maxLength={PSEUDO_MAX}
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError(null);
          }}
        />
        <div className="modal-actions">
          <button className="btn btn-secondary" type="button" onClick={onClose}>
            {t.common.cancel}
          </button>
          <button className="btn btn-primary" type="submit" aria-busy={pending}>
            {t.common.save}
          </button>
        </div>
      </form>
    </Modal>
  );
}
