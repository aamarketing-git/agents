import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TOUR } from '../content/zones';
import { SCORE_WEIGHTS, useApp } from '../state';

/** 운영 시뮬레이션: 초대 링크 → 이벤트 → 관심도 → 리드가 어떻게 쌓이는지 보여 준다 */
export function SimPanel() {
  const { t } = useTranslation();
  const { events, leads } = useApp();
  const [open, setOpen] = useState(false);
  const score = Math.min(100, events.reduce((s, e) => s + SCORE_WEIGHTS[e.type], 0));
  const has = (type: string) => events.some((e) => e.type === type);
  const stage = has('signup_click') ? 'st_signup' : has('consult_request') ? 'st_hot' : score >= 30 ? 'st_engaged' : 'st_visit';

  return (
    <div className={`sim ${open ? 'open' : ''}`}>
      <button className="sim-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="dot" /> {t('sim.open')} <b>{score}</b>
      </button>
      {open && (
        <div className="sim-body">
          <dl>
            <dt>{t('sim.invite')}</dt>
            <dd>{t('sim.inviteVal')}</dd>
            <dt>{t('sim.score')}</dt>
            <dd>
              <div className="bar"><i style={{ width: `${score}%` }} /></div>
              {score} / 100
            </dd>
            <dt>{t('sim.stage')}</dt>
            <dd><span className="sim-stage">{t(`sim.${stage}`)}</span></dd>
            <dt>{t('sim.lead')}</dt>
            <dd>{leads ? t('sim.leadYes', { n: leads }) : t('sim.leadNone')}</dd>
          </dl>
          <b className="sim-sub">{t('sim.events')}</b>
          <ol>
            {events.slice(-6).reverse().map((e, i) => (
              <li key={events.length - i}>
                <time>{new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time>
                {t(`sim.ev_${e.type}`)}
                {e.target && <em>{e.target}</em>}
              </li>
            ))}
          </ol>
          <p className="sim-note">{t('sim.note')}</p>
        </div>
      )}
    </div>
  );
}

export function TourCaption() {
  const { t } = useTranslation();
  const { touring, stopTour } = useApp();
  if (touring === null) return null;
  return (
    <div className="tour">
      <span className="tour-n">{touring + 1} / {TOUR.length}</span>
      <p>{t(TOUR[touring][2])}</p>
      <button className="btn btn-line btn-sm" onClick={stopTour}>{t('sim.stopTour')}</button>
    </div>
  );
}
