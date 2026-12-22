import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { MessageError } from '../data/api';
import { useSettings } from '../i18n/useSettings';

export default function ErrorPage() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const { t } = useSettings();

  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <section className="section">
          <div className="container container--narrow error-page">
            <span className="error-page__code">{notFound ? '404' : 'Oops'}</span>
            <h1>{notFound ? t.error.notFound : t.error.generic}</h1>
            <p className="muted">
              {notFound
                ? null
                :error instanceof MessageError ? t.error[error.key]
                : isRouteErrorResponse(error)
                  ? error.data
                  : error instanceof Error
                    ? error.message
                    : t.error.unknown}
            </p>
            <Link to="/" className="btn btn--primary">
              {t.error.home}
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
