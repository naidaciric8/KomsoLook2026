import { Link } from 'react-router';
import { CATEGORIES, CATEGORY_KEYS } from '../data/constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';

export default function About() {
  const { t } = useSettings();
  useDocumentTitle(t.about.title);

  return (
    <section className="section">
      <div className="container container--narrow prose">
        <p className="eyebrow">{t.about.eyebrow}</p>
        <h1>{t.about.heading}</h1>
        <p className="lead">{t.about.lead}</p>
        <p>{t.about.p1}</p>

        <h2>{t.about.who}</h2>
        <ul className="check-list">
          {t.about.benefits.map(([who, text]) => (
            <li key={who}>
              <strong>{who}</strong> – {text}
            </li>
          ))}
        </ul>

        <h2 id="score">{t.about.scoreTitle}</h2>
        <div className="formula">
          <code>{t.about.formula}</code>
        </div>
        <ul>
          {t.about.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>

        <h2>{t.about.where}</h2>
        <div className="authority-list">
          {CATEGORY_KEYS.map((key) => (
            <div key={key} className="authority">
              <span style={{ backgroundColor: CATEGORIES[key].color }}>{CATEGORIES[key].icon}</span>
              <div>
                <small>{t.categories[key].label}</small>
                <strong>{t.categories[key].authority}</strong>
              </div>
            </div>
          ))}
        </div>
        <h2>{t.about.privacyTitle}</h2>
        <ul>
          {t.about.privacy.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="about-cta">
          <Link to="/report" className="btn btn--primary btn--large">
            {t.about.cta}
          </Link>
        </p>
      </div>
    </section>
  );
}
