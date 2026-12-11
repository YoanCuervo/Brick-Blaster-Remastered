import { Modal } from "../../components/Modal";
import { useT } from "../../i18n/language";
import { Link, navigate } from "../../router";
import { ROUTES } from "../../routes";

interface TrialSignUpModalProps {
  open: boolean;
  onClose: () => void;
}

export function TrialSignUpModal({ open, onClose }: TrialSignUpModalProps) {
  const t = useT();
  return (
    <Modal open={open} onClose={onClose} labelledBy="trial-modal-title">
      <div className="trial-modal-head">
        <h2 id="trial-modal-title" className="h2">
          {t.trial.modalTitle}
        </h2>
        <p className="muted" style={{ margin: 0 }}>
          {t.trial.modalText}
        </p>
      </div>
      <div className="trial-modal-actions">
        <button className="btn btn-secondary" type="button" onClick={() => navigate(ROUTES.home)}>
          {t.trial.noThanks}
        </button>
        <Link className="btn btn-primary" to={ROUTES.signUp}>
          {t.nav.signUp}
        </Link>
      </div>
      <p className="subtle" style={{ margin: 0, fontSize: 11.3 }}>
        {t.trial.modalNote}
      </p>
    </Modal>
  );
}
