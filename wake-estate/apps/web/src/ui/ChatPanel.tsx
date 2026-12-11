import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ZONES, type ZoneId } from '../content/zones';
import { useApp } from '../state';

interface QA {
  q: string;
  a: string;
  tag: 'pass' | 'rewrite' | 'redirect';
  note?: string;
  action?: ZoneId | 'consult' | 'signup';
}

interface Msg {
  from: 'agent' | 'user';
  text: string;
  tag?: QA['tag'];
  note?: string;
  action?: QA['action'];
}

/**
 * AI 직원 대화창 (데모). 실제 서비스에서는 agent Edge Function이
 * KB 검색 → 초안 → 심의 검수 → 통과본만 반환한다. 여기서는 그 단계를 화면에 보여 준다.
 */
export function ChatPanel() {
  const { agent, openAgent, setZone, track, addLead, showToast } = useApp();
  const { t } = useTranslation();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [stage, setStage] = useState<'idle' | 'drafting' | 'checking'>('idle');
  const [form, setForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    setMsgs(agent ? [{ from: 'agent', text: t(`agents.${agent}.greet`) }] : []);
    setStage('idle');
    setForm(false);
  }, [agent, t]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, stage, form]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (!agent) return null;
  const qa = t(`agents.${agent}.qa`, { returnObjects: true }) as QA[];

  const ask = (item: QA) => {
    if (stage !== 'idle') return;
    setForm(false);
    setMsgs((m) => [...m, { from: 'user', text: item.q }]);
    track('chat_message', agent);
    setStage('drafting');
    timers.current.push(
      window.setTimeout(() => setStage('checking'), 550),
      window.setTimeout(() => {
        setStage('idle');
        setMsgs((m) => [...m, { from: 'agent', text: item.a, tag: item.tag, note: item.note, action: item.action }]);
        if (item.action === 'consult') setForm(true);
        if (item.action === 'signup') {
          track('signup_click', 'DEMO-001');
          showToast(t('chat.signupDone'));
        }
      }, 1350),
    );
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || !name.trim() || !phone.trim()) return;
    // 데모: 입력값은 어디에도 저장하지 않는다. 이벤트·리드 수만 시뮬레이션에 반영.
    track('consult_request', 'DEMO-001');
    addLead();
    setName('');
    setPhone('');
    setConsent(false);
    setForm(false);
    setMsgs((m) => [...m, { from: 'agent', text: t('chat.consultDone'), tag: 'pass' }]);
  };

  return (
    <section className="chat" aria-label={t(`agents.${agent}.name`)}>
      <header className="chat-head">
        <div>
          <strong>{t(`agents.${agent}.name`)}</strong>
          <span>{t(`agents.${agent}.role`)} · {t('app.aiBadge')}</span>
        </div>
        <button className="chat-close" onClick={() => openAgent(null)} aria-label={t('chat.close')}>✕</button>
      </header>
      <div className="chat-list" ref={list}>
        {msgs.map((m, i) => (
          <div key={i} className={`msg msg-${m.from}`}>
            <p>{m.text}</p>
            {m.tag && (
              <div className={`tag tag-${m.tag}`}>
                <b>{t(`chat.tag_${m.tag}`)}</b>
                {m.note && <span>{m.note}</span>}
              </div>
            )}
            {m.action && ZONES.includes(m.action as ZoneId) && (
              <button className="btn btn-gold btn-sm" onClick={() => setZone(m.action as ZoneId)}>
                {t('chat.go', { zone: t(`zones.${m.action}`) })}
              </button>
            )}
          </div>
        ))}
        {stage !== 'idle' && (
          <div className="msg msg-agent pending">
            <span className={stage === 'drafting' ? 'on' : 'done'}>① {t('chat.drafting')}</span>
            <span className={stage === 'checking' ? 'on' : ''}>② {t('chat.checking')}</span>
          </div>
        )}
        {form && (
          <form className="consult" onSubmit={submit}>
            <b>{t('chat.consultTitle')}</b>
            <label>
              {t('chat.name')}
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            </label>
            <label>
              {t('chat.phone')}
              <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="off" />
            </label>
            <label className="check">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>{t('chat.consent')}</span>
            </label>
            <button className="btn btn-gold" disabled={!consent || !name.trim() || !phone.trim()}>{t('chat.submit')}</button>
          </form>
        )}
      </div>
      <div className="chips">
        {qa.map((item) => (
          <button key={item.q} className="chip-q" onClick={() => ask(item)} disabled={stage !== 'idle'}>
            {item.q}
          </button>
        ))}
      </div>
      <p className="chat-demo">{t('chat.demo')}</p>
    </section>
  );
}
