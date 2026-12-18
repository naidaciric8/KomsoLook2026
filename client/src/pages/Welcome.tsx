import { Form, Link, redirect, useActionData, useNavigation, type ActionFunctionArgs } from 'react-router';
import Logo from '../components/Logo';
import { loginOfficial, UnauthorizedError } from '../data/api';
import { enterAsCitizen, enterAsOfficial } from '../data/session';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';

/** Both buttons post to this action. `role` tells which one was pressed. */
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();

  if (formData.get('role') === 'citizen') {
    enterAsCitizen();
    return redirect('/');
  }

  try {
    const { token } = await loginOfficial(String(formData.get('password') ?? ''));
    enterAsOfficial(token);
    return redirect('/official');
  } catch (error) {
    return { error: error instanceof UnauthorizedError ? 'wrongPassword' : 'serverDown' } as const;
  }
}

export default function Welcome() {
  const result = useActionData<typeof action>();
  const navigation = useNavigation();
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
            {result?.error && <p className="form-error">{t.welcome[result.error]}</p>}
            <button type="submit" className="btn btn--light btn--block" disabled={isChecking}>
              {isChecking ? t.welcome.checking : t.welcome.officialCta}
            </button>
          </Form>
        </div>
      </main>
    </div>
  );
}
