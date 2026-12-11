import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGS } from '../i18n';
import { useApp, ZONES } from '../state';

export function TopBar() {
  const { t, i18n } = useTranslation();
  const { low, setLow } = useApp();
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">WAKE</span>
        <span className="brand-sub">{t('app.title')}</span>
      </div>
      <div className="topbar-actions">
        <label className="sr-only" htmlFor="lang">{t('app.language')}</label>
        <select id="lang" className="chip" value={i18n.language} onChange={(e) => i18n.changeLanguage(e.target.value)}>
          {LANGS.map((l) => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>
        <button className={`chip ${low ? 'chip-on' : ''}`} aria-pressed={low} onClick={() => setLow(!low)}>
          {low ? t('app.lowModeOn') : t('app.lowMode')}
        </button>
      </div>
    </header>
  );
}

export function WelcomeHint() {
  const { t } = useTranslation();
  const { zone, product } = useApp();
  const [hidden, setHidden] = useState(false);
  if (hidden || zone !== 'showroom' || product) return null;
  return (
    <div className="welcome" onClick={() => setHidden(true)}>
      <strong>{t('app.welcome')}</strong>
      <span>{t('app.hint')}</span>
    </div>
  );
}

export function ZoneBar() {
  const { t } = useTranslation();
  const { zone, setZone } = useApp();
  return (
    <nav className="zonebar" aria-label={t('app.zoneNav')}>
      {ZONES.map((z) => (
        <button key={z} className={`zone-btn ${z === zone ? 'active' : ''}`} aria-current={z === zone} onClick={() => setZone(z)}>
          {t(`zones.${z}`)}
        </button>
      ))}
    </nav>
  );
}

export function ComingSoonCard() {
  const { t } = useTranslation();
  const { zone, setZone } = useApp();
  if (zone === 'showroom') return null;
  return (
    <div className="coming">
      <h2>{t(`zones.${zone}`)}</h2>
      <strong>{t('zone.comingSoon')}</strong>
      <p>{t('zone.comingSoonBody')}</p>
      <button className="btn btn-gold" onClick={() => setZone('showroom')}>{t('zone.goShowroom')}</button>
    </div>
  );
}

export function LowModeSuggest({ onAnswer }: { onAnswer: () => void }) {
  const { t } = useTranslation();
  const { setLow } = useApp();
  return (
    <div className="suggest">
      <span>{t('app.lowModeSuggest')}</span>
      <div>
        <button className="btn btn-gold btn-sm" onClick={() => { setLow(true); onAnswer(); }}>{t('app.yes')}</button>
        <button className="btn btn-line btn-sm" onClick={() => { setLow(false); onAnswer(); }}>{t('app.no')}</button>
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return <div className="toast" role="status">{toast}</div>;
}
