import { useEffect } from "react";
import { getMe } from "../api/profile";
import { BrickArt } from "../components/BrickArt";
import { PageLayout } from "../components/PageLayout";
import { useT } from "../i18n/language";
import { Link, navigate } from "../router";
import { ROUTES } from "../routes";
import "./Home.css";

export function Home() {
  const t = useT();
  // A signed-in player's home is the profile.
  useEffect(() => {
    let live = true;
    void getMe().then((me) => {
      if (live && me) navigate(ROUTES.profile, { replace: true });
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <PageLayout
      title={t.home.title}
      className="home"
      actions={
        <Link className="btn btn-secondary" to={ROUTES.signIn}>
          {t.nav.signIn}
        </Link>
      }
    >
      <div className="home-grid">
        <section className="card home-hero" aria-labelledby="home-title">
          <div className="home-hero-content">
            <h1 id="home-title" className="home-title">
              Brick
              <br />
              Blaster
              <br />
              Remastered
            </h1>
            <p className="home-pitch">{t.home.pitch}</p>
            <div className="home-actions">
              <Link className="btn btn-primary btn-xl" to={ROUTES.trial}>
                {t.home.play}
              </Link>
              <Link className="btn btn-secondary btn-xl" to={ROUTES.signUp}>
                {t.nav.signUp}
              </Link>
            </div>
            <p className="muted home-note">{t.home.note}</p>
          </div>
        </section>
        <figure className="home-art">
          <BrickArt />
        </figure>
      </div>
    </PageLayout>
  );
}
