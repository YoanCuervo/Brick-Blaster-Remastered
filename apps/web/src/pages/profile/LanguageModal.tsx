import { LANGUAGES } from "@brick-blaster/contracts";
import { useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import { changeLanguage } from "../../api/profile";
import { BritishFlag, FrenchFlag } from "../../components/LanguageSwitch";
import { Modal } from "../../components/Modal";
import { useLanguage, useT, type Language } from "../../i18n/language";
import { sessionLost } from "./session";

interface LanguageModalProps {
  open: boolean;
  onClose: () => void;
}

/** Each language named in itself, so that a player lost in the other one still finds theirs. */
const CHOICES: Record<Language, { name: string; Flag: ComponentType }> = {
  fr: { name: "Français", Flag: FrenchFlag },
  en: { name: "English", Flag: BritishFlag },
};

export function LanguageModal({ open, onClose }: LanguageModalProps) {
  const t = useT();
  const current = useLanguage();
  const [selected, setSelected] = useState<Language>(current);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const buttons = useRef<Partial<Record<Language, HTMLButtonElement | null>>>({});

  // Radio group: either arrow moves the choice and the focus to the other language.
  const onKeyDown = (event: KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const next = LANGUAGES[(LANGUAGES.indexOf(selected) + 1) % LANGUAGES.length]!;
    setSelected(next);
    buttons.current[next]?.focus();
  };

  async function save() {
    if (pending) return;
    if (selected === current) {
      onClose();
      return;
    }
    setPending(true);
    setFailed(false);
    const reply = await changeLanguage(selected);
    setPending(false);
    if (reply.ok) onClose();
    else if (!sessionLost(reply)) setFailed(true);
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="language-title" width={440}>
      <div className="modal-head">
        <h2 id="language-title" className="h2">
          {t.profile.chooseLanguage}
        </h2>
        <button className="close" type="button" aria-label={t.common.close} onClick={onClose}>
          ×
        </button>
      </div>
      <p id="language-hint" className="muted language-hint">
        {t.profile.languageHint}
      </p>
      <div
        role="radiogroup"
        aria-labelledby="language-title"
        aria-describedby="language-hint"
        className="language-choices"
        onKeyDown={onKeyDown}
      >
        {LANGUAGES.map((language) => {
          const { name, Flag } = CHOICES[language];
          return (
            <button
              key={language}
              ref={(node) => {
                buttons.current[language] = node;
              }}
              type="button"
              role="radio"
              lang={language}
              aria-checked={selected === language}
              tabIndex={selected === language ? 0 : -1}
              className={selected === language ? "btn btn-primary" : "btn btn-secondary"}
              onClick={() => setSelected(language)}
            >
              <span className="language-flag" aria-hidden="true">
                <Flag />
              </span>
              {name}
            </button>
          );
        })}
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
