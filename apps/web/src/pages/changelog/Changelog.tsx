import { useState } from "react";
import { PageLayout } from "../../components/PageLayout";
import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { RELEASES, splitReleases, type Release } from "./releases";
import "../legal/Legal.css";
import "./Changelog.css";

function ReleaseList({ title, items }: { title: string; items: readonly string[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <h3 className="changelog-kind">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

function ReleaseSection({ release }: { release: Release }) {
  return (
    <section className="legal-section changelog-release" aria-labelledby={`v${release.version}`}>
      <h2 id={`v${release.version}`} className="label label-gold">
        Version {release.version} <span className="subtle changelog-date">· {release.date}</span>
      </h2>
      <ReleaseList title="Nouveautés" items={release.added} />
      <ReleaseList title="Corrections" items={release.fixed} />
    </section>
  );
}

/** Versions of the site, newest first: reached from the version shown on the profile. */
export function Changelog() {
  const { latest, older } = splitReleases(RELEASES);
  const [history, setHistory] = useState(false);

  return (
    <PageLayout
      title="Nouveautés"
      actions={
        <Link className="btn btn-secondary" to={ROUTES.profile}>
          <span aria-hidden="true">←</span> Profil
        </Link>
      }
    >
      <article className="card legal changelog" aria-labelledby="changelog-title">
        <header className="legal-head">
          <h1 id="changelog-title" className="h2">
            Nouveautés
          </h1>
          <p className="subtle legal-date">Version actuelle : {__APP_VERSION__}</p>
        </header>
        {latest.map((release) => (
          <ReleaseSection key={release.version} release={release} />
        ))}
        {older.length > 0 && (
          <>
            {history && (
              <div id="changelog-history" className="changelog-history">
                {older.map((release) => (
                  <ReleaseSection key={release.version} release={release} />
                ))}
              </div>
            )}
            <button
              className="btn btn-secondary changelog-history-toggle"
              type="button"
              aria-expanded={history}
              aria-controls={history ? "changelog-history" : undefined}
              onClick={() => setHistory(!history)}
            >
              {history ? "Masquer l'historique" : "Historique"}
            </button>
          </>
        )}
      </article>
    </PageLayout>
  );
}
