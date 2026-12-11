import { PageLayout } from "../components/PageLayout";
import { useT } from "../i18n/language";
import { Link } from "../router";
import { ROUTES } from "../routes";

export function NotFound() {
  const t = useT();
  return (
    <PageLayout title={t.notFound.title}>
      <section
        className="card"
        aria-labelledby="not-found-title"
        style={{
          margin: "auto",
          width: "min(560px, 100%)",
          padding: 32,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 16,
        }}
      >
        <p className="label label-gold">{t.notFound.label}</p>
        <h1 id="not-found-title" className="h2">
          {t.notFound.title}
        </h1>
        <p className="muted" style={{ margin: 0 }}>
          {t.notFound.text}
        </p>
        <Link className="btn btn-primary" to={ROUTES.home}>
          {t.nav.backHome}
        </Link>
      </section>
    </PageLayout>
  );
}
