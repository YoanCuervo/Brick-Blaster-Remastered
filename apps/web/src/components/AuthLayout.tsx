import type { ReactNode } from "react";
import { Link } from "../router";
import { ROUTES } from "../routes";
import { PageLayout } from "./PageLayout";
import { Wordmark } from "./Wordmark";
import "./AuthLayout.css";

interface AuthLayoutProps {
  /** Page heading, also the document title. */
  title: string;
  lead: string;
  /** The level capture of the left panel (levelArt.ts). */
  art: string;
  children: ReactNode;
}

/** Two columns: illustrated panel on the left, the form card on the right. */
export function AuthLayout({ title, lead, art, children }: AuthLayoutProps) {
  return (
    <PageLayout title={title} actions={false} className="auth">
      <Link className="btn btn-secondary auth-home" to={ROUTES.home}>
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
        Retour<span className="sr-only"> à l'accueil</span>
      </Link>
      <div className="auth-grid">
        <div className="auth-art">
          <img src={art} alt="" aria-hidden="true" width={640} height={480} />
          <div className="auth-tagline">
            <p className="auth-tagline-title">
              Trois mondes, <span className="gold">un classement</span>.
            </p>
            <p className="muted auth-small">
              Ton compte garde tes scores, tes stats et ta place dans les Limbes.
            </p>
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
