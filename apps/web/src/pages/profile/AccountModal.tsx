import { Modal } from "../../components/Modal";
import { useT } from "../../i18n/language";
import { Link } from "../../router";
import { ROUTES } from "../../routes";

export type AccountAction = "avatar" | "pseudo" | "password" | "language" | "delete";

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  /** Opens the modal of an action; this one closes first. */
  onPick: (action: AccountAction) => void;
  onSignOut: () => void;
}

const Arrow = () => <span aria-hidden="true">→</span>;

export function AccountModal({ open, onClose, onPick, onSignOut }: AccountModalProps) {
  const t = useT();
  return (
    <Modal open={open} onClose={onClose} labelledBy="account-title" width={420}>
      <div className="modal-head">
        <h2 id="account-title" className="h2">
          {t.profile.account}
        </h2>
        <button className="close" type="button" aria-label={t.common.close} onClick={onClose}>
          ×
        </button>
      </div>
      <div className="account-rows">
        <button className="profile-row" type="button" onClick={() => onPick("avatar")}>
          {t.profile.changeAvatar}
          <Arrow />
        </button>
        <button className="profile-row" type="button" onClick={() => onPick("pseudo")}>
          {t.profile.changePseudo}
          <Arrow />
        </button>
        <button className="profile-row" type="button" onClick={() => onPick("password")}>
          {t.profile.changePassword}
          <Arrow />
        </button>
        <button className="profile-row" type="button" onClick={() => onPick("language")}>
          {t.profile.language}
          <Arrow />
        </button>
        <button className="profile-row" type="button" onClick={() => onPick("delete")}>
          {t.profile.deleteAccount}
          <Arrow />
        </button>
        <button className="profile-row profile-row-signout" type="button" onClick={onSignOut}>
          {t.profile.signOut}
          <Arrow />
        </button>
      </div>
      <footer className="profile-footer">
        <Link to={ROUTES.legal}>{t.footer.legal}</Link>
        <Link to={ROUTES.terms}>{t.profile.footerTerms}</Link>
        <Link to={ROUTES.privacy}>{t.profile.footerPrivacy}</Link>
      </footer>
    </Modal>
  );
}
