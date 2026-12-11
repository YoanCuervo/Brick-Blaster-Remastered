import { useState } from "react";
import { PageLayout } from "../../components/PageLayout";
import { locale, useLanguage, useT } from "../../i18n/language";
import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { RELEASES, splitReleases, type Localized, type Release } from "./releases";
import "../legal/Legal.css";
import "./Changelog.css";

function ReleaseList({ title, items }: { title: string; items: readonly Localized[] }) {
  const language = useLanguage();
  if (items.length === 0) return null;
  return (
    <>
      <h3 className="changelog-kind">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item.fr}>{item[language]}</li>
        ))}
      </ul>
    </>
  );
}

/** « 2026-12-11 » → « 11 décembre 2026 », « 11 December 2026 ». */
const releaseDate = (date: string): string =>
  new Intl.DateTimeFormat(locale(), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

function ReleaseSection({ release }: { release: Release }) {
  const t = useT();
  return (
    <section className="legal-section changelog-release" aria-labelledby={`v${release.version}`}>
      <h2 id={`v${release.version}`} className="label label-gold">
        {t.changelog.version(release.version)}{" "}
        <span className="subtle changelog-date">· {releaseDate(release.date)}</span>
      </h2>
      <ReleaseList title={t.changelog.added} items={release.added} />
      <ReleaseList title={t.changelog.fixed} items={release.fixed} />
    </section>
  );
}

/** Versions of the site, newest first: reached from the version shown on the profile. */
export function Changelog() {
  const t = useT();
  const { latest, older } = splitReleases(RELEASES);
  const [history, setHistory] = useState(false);

  return (
    <PageLayout
      title={t.changelog.title}
      actions={
        <Link className="btn btn-secondary" to={ROUTES.profile}>
          <span aria-hidden="true">←</span> {t.nav.profile}
        </Link>
      }
    >
      <article className="card legal changelog" aria-labelledby="changelog-title">
        <header className="legal-head">
          <h1 id="changelog-title" className="h2">
            {t.changelog.title}
          </h1>
          <p className="subtle legal-date">{t.changelog.current(__APP_VERSION__)}</p>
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
              {history ? t.changelog.hideHistory : t.changelog.history}
            </button>
          </>
        )}
      </article>
    </PageLayout>
  );
}
