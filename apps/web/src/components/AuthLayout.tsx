import type { ReactNode } from "react";
import { useLanguage, useT } from "../i18n/language";
import type { LevelArt } from "./levelArt";
import { Link } from "../router";
import { ROUTES } from "../routes";
import { LanguageSwitch } from "./LanguageSwitch";
import { PageLayout } from "./PageLayout";
import { Wordmark } from "./Wordmark";
import "./AuthLayout.css";

interface AuthLayoutProps {
  /** Page heading, also the document title. */
  title: string;
  lead: string;
  /** The level capture of the left panel (levelArt.ts), in the site's language. */
  art: LevelArt;
  children: ReactNode;
}

/** Two columns: illustrated panel on the left, the form card on the right. */
export function AuthLayout({ title, lead, art, children }: AuthLayoutProps) {
  const t = useT();
  const language = useLanguage();
  return (
    <PageLayout title={title} actions={false} className="auth">
      <div className="auth-top">
        <Link className="btn btn-secondary" to={ROUTES.home}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
            aria-hidden="true"
          >
            <path d="M20 12H5M11 5l-7 7 7 7" />
          </svg>
          <span aria-hidden="true">{t.nav.back}</span>
          <span className="sr-only">{t.nav.backHome}</span>
        </Link>
        <LanguageSwitch />
      </div>
      <div className="auth-grid">
        <div className="auth-art">
          <img src={art[language]} alt="" aria-hidden="true" width={640} height={480} />
          <div className="auth-tagline">
            <p className="auth-tagline-title">
              {t.auth.tagline}
              <span className="gold">{t.auth.taglineGold}</span>
              {t.auth.taglineEnd}
            </p>
            <p className="muted auth-small">{t.auth.pitch}</p>
          </div>
        </div>
        <section className="card auth-card" aria-labelledby="auth-title">
          <Wordmark />
          <div className="auth-body">
            <div>
              <h1 id="auth-title" className="h2">
                {title}
              </h1>
              <p className="muted auth-small">{lead}</p>
            </div>
            {children}
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
