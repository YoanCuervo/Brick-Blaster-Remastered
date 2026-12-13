import { useEffect, type ReactNode } from "react";
import { usePointerLocked } from "../hooks/usePointerLocked";
import { useT } from "../i18n/language";
import { Link } from "../router";
import { ROUTES } from "../routes";
import { Backdrop } from "./Backdrop";
import { LanguageSwitch } from "./LanguageSwitch";
import { Wordmark } from "./Wordmark";

interface PageLayoutProps {
  /** Document title, suffixed with the site name. */
  title: string;
  /** Right side of the top bar, before the language switch; `false` hides the whole bar (forms carry their own wordmark). */
  actions?: ReactNode | false;
  footer?: boolean;
  /** Extra class on the page root, for page-specific spacing. */
  className?: string;
  children: ReactNode;
}

export function PageLayout({
  title,
  actions,
  footer = true,
  className,
  children,
}: PageLayoutProps) {
  const t = useT();
  const locked = usePointerLocked();
  useEffect(() => {
    document.title = `${title} · Brick Blaster Remastered`;
  }, [title]);

  return (
    <div className={className ? `page ${className}` : "page"}>
      <Backdrop />
      {actions !== false && (
        <header className="topbar" inert={locked}>
          <Wordmark />
          <div className="topbar-actions">
            {actions}
            <LanguageSwitch />
          </div>
        </header>
      )}
      <main className="page-main">{children}</main>
      {footer && (
        <footer className="footer">
          <Link to={ROUTES.legal}>{t.footer.legal}</Link>
          <Link to={ROUTES.terms}>{t.footer.terms}</Link>
          <Link to={ROUTES.privacy}>{t.footer.privacy}</Link>
        </footer>
      )}
    </div>
  );
}
