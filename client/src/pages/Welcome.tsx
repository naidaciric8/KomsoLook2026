import { Form, Link, useActionData, useNavigation, useSearchParams } from 'react-router';
import Logo from '../components/Logo';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { action } from '../loaders/welcome';

export default function Welcome() {
  const result = useActionData<typeof action>();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const { t, language, toggleLanguage } = useSettings();
  useDocumentTitle(t.welcome.title);

  const isChecking = navigation.state === 'submitting' && navigation.formData?.get('role') === 'official';

  return (
    <div className="welcome">
      <header className="welcome__top">
        <Link to="/welcome" className="logo">
          <Logo size={38} />
          <span>
            Komšo<i>look</i>
          </span>
        </Link>
        <button type="button" className="toggle toggle--lang" onClick={toggleLanguage} aria-label={t.nav.switchLanguage}>
          <span className={language === 'bs' ? 'is-active' : ''}>BS</span>
          <span className={language === 'en' ? 'is-active' : ''}>EN</span>
        </button>
      </header>

      <main className="welcome__main">
        <h1>{t.welcome.title}</h1>
        <p className="welcome__intro">{t.welcome.intro}</p>
        {searchParams.has('expired') && <p className="form-error" role="alert">{t.official.sessionExpired}</p>}

        <div className="welcome__choices">
          <Form method="post" className="role-card">
            <span className="role-card__icon" aria-hidden="true">🏘️</span>
            <h2>{t.welcome.citizen}</h2>
            <p>{t.welcome.citizenText}</p>
            <button type="submit" name="role" value="citizen" className="btn btn--primary btn--block">
              {t.welcome.citizenCta}
            </button>
          </Form>

          <Form method="post" className="role-card role-card--dark">
            <span className="role-card__icon" aria-hidden="true">🏛️</span>
            <h2>{t.welcome.official}</h2>
            <p>{t.welcome.officialText}</p>
            <input type="hidden" name="role" value="official" />
            <label className="field">
              {t.welcome.password}
              <input type="password" name="password" className="input" required autoComplete="current-password" />
            </label>
            {result?.error && <p className="form-error" role="alert">{t.welcome[result.error]}</p>}
            <button type="submit" className="btn btn--light btn--block" disabled={isChecking}>
              {isChecking ? t.welcome.checking : t.welcome.officialCta}
            </button>
          </Form>
        </div>
      </main>
    </div>
  );
}
