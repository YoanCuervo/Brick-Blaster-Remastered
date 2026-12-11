import { useRef, useState, type KeyboardEvent } from "react";
import { changeAvatar } from "../../api/profile";
import { AVATARS, AvatarArt } from "../../components/Avatar";
import { Modal } from "../../components/Modal";
import { useT } from "../../i18n/language";
import { sessionLost } from "./session";

interface AvatarModalProps {
  open: boolean;
  avatar: number | null;
  onClose: () => void;
  onSaved: (avatar: number) => void;
}

const COLUMNS = 3;
const MOVES: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: COLUMNS,
  ArrowUp: -COLUMNS,
};

export function AvatarModal({ open, avatar, onClose, onSaved }: AvatarModalProps) {
  const t = useT();
  const [selected, setSelected] = useState(avatar);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  // Radio group: arrows move the choice and the focus together, wrapping around the grid.
  const onKeyDown = (event: KeyboardEvent) => {
    const move = MOVES[event.key];
    if (move === undefined) return;
    event.preventDefault();
    const next = ((selected ?? 0) + move + AVATARS.length) % AVATARS.length;
    setSelected(next);
    buttons.current[next]?.focus();
  };

  async function save() {
    if (pending) return;
    if (selected === null || selected === avatar) {
      onClose();
      return;
    }
    setPending(true);
    setFailed(false);
    const reply = await changeAvatar(selected);
    setPending(false);
    if (reply.ok) onSaved(selected);
    else if (!sessionLost(reply)) setFailed(true);
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="avatar-title" width={440}>
      <div className="modal-head">
        <h2 id="avatar-title" className="h2">
          {t.profile.chooseAvatar}
        </h2>
        <button className="close" type="button" aria-label={t.common.close} onClick={onClose}>
          ×
        </button>
      </div>
      <div
        role="radiogroup"
        aria-labelledby="avatar-title"
        className="avatar-grid"
        onKeyDown={onKeyDown}
      >
        {AVATARS.map((item, index) => (
          <button
            key={item.name}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected === index}
            aria-label={t.avatars[item.name]}
            tabIndex={index === (selected ?? 0) ? 0 : -1}
            className="avatar-choice"
            onClick={() => setSelected(index)}
          >
            <AvatarArt index={index} />
          </button>
        ))}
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
          className="btn btn-primary"
          type="button"
          aria-busy={pending}
          onClick={() => void save()}
        >
          {t.common.confirm}
        </button>
      </div>
    </Modal>
  );
}
