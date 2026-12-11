import { useId } from "react";
import { chooseLanguage } from "../api/profile";
import { useLanguage, useT, type Language } from "../i18n/language";

export function FrenchFlag() {
  return (
    <svg className="lang-switch-flag" viewBox="0 0 3 2" preserveAspectRatio="none">
      <rect width="1" height="2" fill="#0055a4" />
      <rect x="1" width="1" height="2" fill="#ffffff" />
      <rect x="2" width="1" height="2" fill="#ef4135" />
    </svg>
  );
}

export function BritishFlag() {
  // Ids are per instance: two flags on one page must not share a clip path.
  const id = useId();
  return (
    <svg className="lang-switch-flag" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice">
      <clipPath id={id}>
        <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
      </clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0 0l60 30m0-30L0 30" stroke="#ffffff" strokeWidth="6" />
      <path d="M0 0l60 30m0-30L0 30" clipPath={`url(#${id})`} stroke="#c8102e" strokeWidth="4" />
      <path d="M30 0v30M0 15h60" stroke="#ffffff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#c8102e" strokeWidth="6" />
    </svg>
  );
}

/**
 * FR [flag] EN: one button that switches the whole site at once; the square slides next to the
 * current language and the rail shows its flag. The choice stays in this browser, and on the
 * account when signed in.
 */
export function LanguageSwitch() {
  const t = useT();
  const current = useLanguage();
  const next: Language = current === "fr" ? "en" : "fr";
  return (
    <button
      type="button"
      className="lang-switch"
      data-lang={current}
      aria-label={t.language.switchTo}
      title={t.language.switchTo}
      onClick={() => chooseLanguage(next)}
    >
      <span className="lang-switch-label" lang="fr" aria-hidden="true">
        FR
      </span>
      <span className="lang-switch-rail" aria-hidden="true">
        {current === "en" ? <BritishFlag /> : <FrenchFlag />}
        <span className="lang-switch-knob" />
      </span>
      <span className="lang-switch-label" lang="en" aria-hidden="true">
        EN
      </span>
    </button>
  );
}
