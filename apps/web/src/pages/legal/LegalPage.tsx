import type { ReactNode } from "react";
import { PageLayout } from "../../components/PageLayout";
import { locale, setLanguage, useLanguage, useT } from "../../i18n/language";
import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "./legalInfo";
import "./Legal.css";

interface LegalPageProps {
  title: string;
  children: ReactNode;
}

function updatedOn(): string {
  // UTC both ways, so the day never shifts with the reader's time zone.
  return new Date(`${LEGAL_UPDATED}T00:00:00Z`).toLocaleDateString(locale(), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Reading layout of the legal pages: one card, a title, the update date and h2 sections. */
export function LegalPage({ title, children }: LegalPageProps) {
  const t = useT();
  const language = useLanguage();
  return (
    <PageLayout
      title={title}
      actions={
        <Link className="btn btn-secondary" to={ROUTES.home}>
          <span aria-hidden="true">←</span> {t.nav.home}
        </Link>
      }
    >
      <article className="card legal" aria-labelledby="legal-title">
        <header className="legal-head">
          <h1 id="legal-title" className="h2">
            {title}
          </h1>
          <p className="subtle legal-date">{t.legal.updated(updatedOn())}</p>
          {language !== "fr" && (
            <p className="legal-notice">
              {t.legal.translationNotice}{" "}
              <button className="link" type="button" onClick={() => setLanguage("fr")}>
                {t.legal.readFrench}
              </button>
            </p>
          )}
        </header>
        {children}
      </article>
    </PageLayout>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="legal-section">
      <h2 className="label label-gold">{title}</h2>
      {children}
    </section>
  );
}

export function ContactEmail() {
  const t = useT();
  if (CONTACT_EMAIL === null) {
    return <span className="error">{t.legal.missingContact}</span>;
  }
  return (
    <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
      {CONTACT_EMAIL}
    </a>
  );
}
