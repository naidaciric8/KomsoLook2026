import { Form, Link } from 'react-router';
import { getRole } from '../data/session';
import { useSettings } from '../i18n/useSettings';
import Logo from './Logo';

const YEAR = new Date().getFullYear();

export default function Footer() {
  const { t } = useSettings();

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__brand">
            <Logo size={30} />
            <span>
              Komšo<strong>look</strong>
            </span>
          </p>
          <p className="footer__text">{t.footer.text}</p>
        </div>
        <div className="footer__links">
          <Link to="/issues">{t.footer.allIssues}</Link>
          <Link to="/petitions">{t.nav.petitions}</Link>
          <Link to="/about">{t.nav.about}</Link>
          {/* Resets the database to the demo data – only officials see this button */}
          {getRole() === 'official' && (
            <Form method="post" action="/reset">
              <button type="submit" className="footer__reset">
                {t.footer.reset}
              </button>
            </Form>
          )}
        </div>
      </div>
      <p className="footer__bottom">CS412 Web Application Development · {YEAR}</p>
    </footer>
  );
}
