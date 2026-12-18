import { useRef } from 'react';
import { Link } from 'react-router';
import { useSettings } from '../i18n/useSettings';

/**
 * Dark "city map" shown on the right side of the home hero.
 * Streets and the river are plain SVG; pins and labels are HTML on top.
 * The whole card tilts slightly in 3D following the mouse.
 */
export default function HeroMap() {
  const { t } = useSettings();
  const cardRef = useRef<HTMLDivElement>(null);

  function handleMove(event: React.MouseEvent<HTMLDivElement>) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5; // -0.5 … 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--tilt-x', `${(-y * 8).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${(x * 10).toFixed(2)}deg`);
    card.style.setProperty('--glow-x', `${((x + 0.5) * 100).toFixed(1)}%`);
    card.style.setProperty('--glow-y', `${((y + 0.5) * 100).toFixed(1)}%`);
  }

  function handleLeave() {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  }

  return (
    <div className="hero-map" onMouseMove={handleMove} onMouseLeave={handleLeave}>
      <div className="hero-map__card" ref={cardRef}>
        <svg className="hero-map__svg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* streets */}
          <g className="hero-map__streets">
            <path d="M-20 92 L540 62" />
            <path d="M70 -20 L120 400" />
            <path d="M300 -20 L282 400" />
            <path d="M-20 300 L540 250" className="hero-map__street--thin" />
            <path d="M190 -20 L215 400" className="hero-map__street--thin" />
            <path d="M420 -20 L455 400" className="hero-map__street--thin" />
          </g>
          {/* river */}
          <path
            className="hero-map__river"
            d="M-20 236 C 80 200, 150 180, 240 178 S 400 150, 540 120"
          />
          <path
            className="hero-map__river-flow"
            d="M-20 236 C 80 200, 150 180, 240 178 S 400 150, 540 120"
          />
        </svg>

        {/* soft light that follows the mouse */}
        <div className="hero-map__glow" />

        <span className="hero-map__live">
          <i /> {t.home.mapLive}
        </span>

        {/* pins */}
        <span className="hero-map__pin hero-map__pin--critical" style={{ left: '30%', top: '52%' }} />
        <span className="hero-map__pin hero-map__pin--progress" style={{ left: '62%', top: '30%' }} />
        <span className="hero-map__pin hero-map__pin--petition" style={{ left: '73%', top: '69%' }} />

        {/* labels */}
        <Link to="/priority" className="hero-map__label hero-map__label--one" style={{ left: '8%', top: '14%' }}>
          <small className="tone-critical">{t.home.ticket1Sub}</small>
          <strong>{t.home.ticket1}</strong>
        </Link>
        <Link to="/issues" className="hero-map__label hero-map__label--two" style={{ left: '38%', top: '40%' }}>
          <small className="tone-progress">{t.home.ticket2Sub}</small>
          <strong>{t.home.ticket2}</strong>
        </Link>
        <Link to="/petitions" className="hero-map__label hero-map__label--three" style={{ left: '14%', top: '68%' }}>
          <small className="tone-petition">{t.home.ticket3Sub}</small>
          <strong>{t.home.ticket3}</strong>
        </Link>
      </div>
    </div>
  );
}
