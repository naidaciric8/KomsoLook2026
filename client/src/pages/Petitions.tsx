import { Link, useLoaderData } from 'react-router';
import EmptyState from '../components/EmptyState';
import PetitionCard from '../components/PetitionCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { loader } from '../loaders/petitions';

export default function Petitions() {
  const { active, delivered } = useLoaderData<typeof loader>();
  const { t } = useSettings();
  useDocumentTitle(t.petitions.title);

  return (
    <section className="section">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">{t.petitions.eyebrow}</p>
            <h1>{t.petitions.title}</h1>
            <p className="muted">{t.petitions.intro}</p>
          </div>
          <Link to="/petitions/new" className="btn btn--primary">
            {t.petitions.start}
          </Link>
        </div>

        <h2 className="subhead">{t.petitions.collecting(active.length)}</h2>
        {active.length === 0 ? (
          <EmptyState icon="🖊️" title={t.petitions.emptyTitle}>
            <p>{t.petitions.emptyText}</p>
          </EmptyState>
        ) : (
          <div className="grid grid--2">
            {active.map((petition) => (
              <PetitionCard key={petition.id} petition={petition} />
            ))}
          </div>
        )}

        {delivered.length > 0 && (
          <>
            <h2 className="subhead">{t.petitions.delivered(delivered.length)}</h2>
            <div className="grid grid--2">
              {delivered.map((petition) => (
                <PetitionCard key={petition.id} petition={petition} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
