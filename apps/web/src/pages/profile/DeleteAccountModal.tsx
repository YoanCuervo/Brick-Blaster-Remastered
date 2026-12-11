import { useState } from "react";
import { deleteAccount } from "../../api/profile";
import { Modal } from "../../components/Modal";
import { useT } from "../../i18n/language";
import { navigate } from "../../router";
import { ROUTES } from "../../routes";
import { sessionLost } from "./session";

interface DeleteAccountModalProps {
  open: boolean;
  onClose: () => void;
}

export function DeleteAccountModal({ open, onClose }: DeleteAccountModalProps) {
  const t = useT();
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  // The word to type follows the page's language; the API gets the contracts' own word.
  const confirmed = typed.trim() === t.profile.deleteWord;

  async function remove() {
    if (!confirmed || pending) return;
    setPending(true);
    setFailed(false);
    const reply = await deleteAccount();
    setPending(false);
    if (reply.ok) navigate(ROUTES.home, { replace: true });
    else if (!sessionLost(reply)) setFailed(true);
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="delete-title" role="alertdialog">
      <h2 id="delete-title" className="h2">
        {t.profile.deleteAccount}
      </h2>
      <p id="delete-warning" className="alert alert-danger" style={{ fontWeight: 400 }}>
        {t.profile.deleteWarning}
      </p>
      <form
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: 20 }}
        onSubmit={(event) => {
          event.preventDefault();
          void remove();
        }}
      >
        <div className="field">
          <label htmlFor="delete-confirm">{t.profile.deleteConfirm(t.profile.deleteWord)}</label>
          <input
            className="input"
            id="delete-confirm"
            type="text"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="delete-warning"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </div>
        {failed && (
          <p className="alert alert-danger" role="alert">
            {t.errors.generic}
          </p>
        )}
        <div className="modal-actions">
          <button className="btn btn-secondary" type="button" onClick={onClose}>
            {t.common.cancel}
          </button>
          <button
            className="btn btn-delete"
            type="submit"
            disabled={!confirmed}
            aria-busy={pending}
          >
            {t.profile.delete}
          </button>
        </div>
      </form>
    </Modal>
  );
}
