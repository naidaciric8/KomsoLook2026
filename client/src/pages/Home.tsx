import { useEffect } from 'react';
import { Link, useLoaderData } from 'react-router';
import HeroMap from '../components/HeroMap';
import IssueCard from '../components/IssueCard';
import PetitionCard from '../components/PetitionCard';
import { getPetitions, getRankedIssues, getStats } from '../data/api';
import { CATEGORIES, CATEGORY_KEYS } from '../data/constants';
import { useCountUp } from '../hooks/useCountUp';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';

export async function loader() {
  // run the three requests in parallel
  const [stats, ranked, petitions] = await Promise.all([getStats(), getRankedIssues(), getPetitions()]);
  return {
    stats,
    urgent: ranked.slice(0, 3),
    activePetitions: petitions.filter((p) => p.status === 'active').slice(0, 2),
  };
}

function Stat({ value, label }: { value: number; label: string }) {
  const animated = useCountUp(value);
  return (
    <div className="stat">
      <span className="stat__value">{animated}</span>
      <span className="stat__label">{label}</span>
    </div>
  );
}

const STEP_ICONS = ['📸', '✋', '🖊️', '📬'];

export default function Home() {
  const { stats, urgent, activePetitions } = useLoaderData<typeof loader>();
  const { t } = useSettings();
  useDocumentTitle(t.home.title);

  // fade sections in as they scroll into view
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <p className="eyebrow">{t.home.eyebrow}</p>
            <h1>
              {t.home.h1a}
              <br />
              <span className="highlight">{t.home.h1b}</span>
            </h1>
            <p className="hero__lead">{t.home.lead}</p>
            <div className="hero__actions">
              <Link to="/report" className="btn btn--primary btn--large">
                {t.home.report}
              </Link>
              <Link to="/priority" className="btn btn--ghost btn--large">
                {t.home.seeUrgent}
              </Link>
            </div>
          </div>

          <HeroMap />
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats-strip__inner">
          <Stat value={stats.reported} label={t.home.stats.reported} />
          <Stat value={stats.supports} label={t.home.stats.supports} />
          <Stat value={stats.signatures} label={t.home.stats.signatures} />
          <Stat value={stats.sent} label={t.home.stats.sent} />
          <Stat value={stats.resolved} label={t.home.stats.resolved} />
        </div>
      </section>

      <section className="section" data-reveal>
        <div className="container">
          <div className="section__head">
            <div>
              <p className="eyebrow">{t.home.rightNow}</p>
              <h2>{t.home.mostUrgent}</h2>
            </div>
            <Link to="/priority" className="link-arrow">
              {t.home.fullBoard}
            </Link>
          </div>
          <div className="grid grid--3">
            {urgent.map(({ issue, score }, index) => (
              <IssueCard key={issue.id} issue={issue} score={score} rank={index + 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--dark" data-reveal>
        <div className="container">
          <p className="eyebrow eyebrow--light">{t.home.howItWorks}</p>
          <h2>{t.home.stepsTitle}</h2>
          <ol className="steps">
            {t.home.steps.map((step, index) => (
              <li key={step.title} className="step">
                <span className="step__number">0{index + 1}</span>
                <span className="step__icon" aria-hidden="true">
                  {STEP_ICONS[index]}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" data-reveal>
        <div className="container">
          <div className="section__head">
            <div>
              <p className="eyebrow">{t.home.browse}</p>
              <h2>{t.home.bothering}</h2>
            </div>
          </div>
          <div className="category-grid">
            {CATEGORY_KEYS.map((key) => (
              <Link
                key={key}
                to={`/issues?category=${key}`}
                className="category-tile"
                style={{ backgroundColor: CATEGORIES[key].color }}
              >
                <span aria-hidden="true">{CATEGORIES[key].icon}</span>
                {t.categories[key].label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tinted" data-reveal>
        <div className="container">
          <div className="section__head">
            <div>
              <p className="eyebrow">{t.home.petitions}</p>
              <h2>{t.home.addName}</h2>
            </div>
            <Link to="/petitions" className="link-arrow">
              {t.home.allPetitions}
            </Link>
          </div>
          <div className="grid grid--2">
            {activePetitions.map((petition) => (
              <PetitionCard key={petition.id} petition={petition} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" data-reveal>
        <div className="container cta-banner">
          <div>
            <h2>{t.home.ctaTitle}</h2>
            <p>{t.home.ctaText}</p>
          </div>
          <Link to="/report" className="btn btn--primary btn--large">
            {t.home.report}
          </Link>
        </div>
      </section>
    </>
  );
}
