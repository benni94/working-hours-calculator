import { useEffect, useState } from 'react';
import { detectLanguage, translate, type Language, type TranslationKey } from './i18n';
import './App.css';

const STORAGE_KEY = 'working-hours-v1';
const DAY_MINUTES = 24 * 60;

interface WorkState {
  startTime: string;
  lunchMode: 'duration' | 'range';
  lunchMinutes: number;
  lunchFrom: string;
  lunchTo: string;
  targetMinutes: number;
  breaks: { id: number; minutes: number; }[];
}

const DEFAULT_STATE: WorkState = {
  startTime: '08:00',
  lunchMode: 'duration',
  lunchMinutes: 30,
  lunchFrom: '12:00',
  lunchTo: '12:30',
  targetMinutes: 8 * 60 + 30,
  breaks: [],
};

let nextBreakId = 1;

function timeToMinutes(value: string): number {
  const [h, m] = value.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToTime(minutes: number): string {
  const m = ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function formatDuration(minutes: number): string {
  const sign = minutes < 0 ? '-' : '';
  const abs = Math.abs(minutes);
  return `${sign}${Math.floor(abs / 60)}:${String(abs % 60).padStart(2, '0')} h`;
}

function loadState(): WorkState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    /* ignore corrupted storage */
  }
  return DEFAULT_STATE;
}

export default function App() {
  const [state, setState] = useState<WorkState>(loadState);
  const [lang, setLang] = useState<Language>(detectLanguage);
  const [now, setNow] = useState(() => new Date());

  const t = (key: TranslationKey) => translate(lang, key);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem('whc-language', lang);
    document.documentElement.lang = lang;
    document.title = translate(lang, 'docTitle');
  }, [lang]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const update = (patch: Partial<WorkState>) =>
    setState((s) => ({ ...s, ...patch }));

  const startMin = timeToMinutes(state.startTime);
  const lunchMin =
    state.lunchMode === 'range'
      ? Math.max(0, timeToMinutes(state.lunchTo) - timeToMinutes(state.lunchFrom))
      : state.lunchMinutes;
  const extraBreakMin = state.breaks.reduce((sum, b) => sum + b.minutes, 0);
  const totalBreakMin = lunchMin + extraBreakMin;
  const totalDayMin = state.targetMinutes + totalBreakMin;
  const endMin = startMin + totalDayMin;
  const nextDay = endMin >= DAY_MINUTES;
  const startDate = new Date(now);
  startDate.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
  const endDate = new Date(startDate.getTime() + totalDayMin * 60_000);
  const nowTrunc = new Date(now);
  nowTrunc.setSeconds(0, 0);
  const workedMin = Math.floor((nowTrunc.getTime() - startDate.getTime()) / 60_000);
  const remainingMin = Math.ceil((endDate.getTime() - nowTrunc.getTime()) / 60_000);
  const progress = Math.min(Math.max(workedMin / Math.max(totalDayMin, 1), 0), 1);
  const done = remainingMin <= 0;

  return (
    <div className="app">
      <header className="header">
        <div className="header-controls">
          <h1>{t('appTitle')}</h1>
          <div className="lang-toggle" role="group" aria-label="Language">
            {(['en', 'de'] as const).map((l) => (
              <button
                key={l}
                className={lang === l ? 'active' : ''}
                onClick={() => setLang(l)}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <label className="target">
            <span>{t('dailyTarget')}</span>
            <input
              type="time"
              value={minutesToTime(state.targetMinutes)}
              onChange={(e) => update({ targetMinutes: timeToMinutes(e.target.value) })}
            />
          </label>
        </div>
      </header>

      <main className="layout">
        <div className="inputs">
          <section className="card">
            <h2>{t('workDay')}</h2>
            <div className="field-row">
              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="start-time">{t('startTime')}</label>
                  <div className="mini-toggle">
                    <button
                      type="button"
                      onClick={() => {
                        const current = new Date()
                        setNow(current)
                        update({ startTime: minutesToTime(current.getHours() * 60 + current.getMinutes()) })
                      }}
                    >
                      {t('now')}
                    </button>
                  </div>
                </div>
                <input
                  id="start-time"
                  type="time"
                  value={state.startTime}
                  onChange={(e) => update({ startTime: e.target.value })}
                />
              </div>
              <div className="field">
                <div className="field-label-row">
                  <span>{t('lunchBreak')}</span>
                  <div className="mini-toggle" role="group">
                    <button
                      className={state.lunchMode === 'duration' ? 'active' : ''}
                      onClick={() => update({ lunchMode: 'duration' })}
                    >
                      {t('duration')}
                    </button>
                    <button
                      className={state.lunchMode === 'range' ? 'active' : ''}
                      onClick={() => update({ lunchMode: 'range' })}
                    >
                      {t('fromTo')}
                    </button>
                  </div>
                </div>
                {state.lunchMode === 'duration' ? (
                  <input
                    type="time"
                    value={minutesToTime(state.lunchMinutes)}
                    onChange={(e) => update({ lunchMinutes: timeToMinutes(e.target.value) })}
                  />
                ) : (
                  <div className="lunch-range">
                    <input
                      type="time"
                      aria-label={t('from')}
                      value={state.lunchFrom}
                      onChange={(e) => update({ lunchFrom: e.target.value })}
                    />
                    <span className="range-sep">–</span>
                    <input
                      type="time"
                      aria-label={t('to')}
                      value={state.lunchTo}
                      onChange={(e) => update({ lunchTo: e.target.value })}
                    />
                    <span className="range-result">= {formatDuration(lunchMin)}</span>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="card">
            <h2>{t('extraBreaks')}</h2>
            {state.breaks.length === 0 && (
              <p className="empty">{t('noExtraBreaks')}</p>
            )}
            {state.breaks.map((b) => (
              <div className="break-row" key={b.id}>
                <input
                  type="time"
                  value={minutesToTime(b.minutes)}
                  onChange={(e) =>
                    update({
                      breaks: state.breaks.map((x) =>
                        x.id === b.id ? { ...x, minutes: timeToMinutes(e.target.value) } : x,
                      ),
                    })
                  }
                />
                <button
                  className="icon-btn"
                  aria-label={t('removeBreak')}
                  onClick={() => update({ breaks: state.breaks.filter((x) => x.id !== b.id) })}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              className="add-btn"
              onClick={() =>
                update({ breaks: [...state.breaks, { id: nextBreakId++, minutes: 15 }] })
              }
            >
              {t('addBreak')}
            </button>
            <p className="break-total">{t('totalBreaks')}: {formatDuration(totalBreakMin)}</p>
          </section>
        </div>

        <section className="card result">
          <h2>{done ? t('doneForToday') : t('endOfWork')}</h2>
          <p className="end-time">
            {minutesToTime(endMin)}
            {nextDay && <span className="badge">{t('nextDay')}</span>}
          </p>

          <div className="progress" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
          </div>

          <dl className="stats">
            <div>
              <dt>{t('workedSoFar')}</dt>
              <dd>{workedMin > 0 ? formatDuration(workedMin) : t('notStarted')}</dd>
            </div>
            <div>
              <dt>{done ? t('overtime') : t('remaining')}</dt>
              <dd className={done ? 'success' : ''}>{formatDuration(Math.abs(remainingMin))}</dd>
            </div>
            <div>
              <dt>{t('target')}</dt>
              <dd>{formatDuration(state.targetMinutes)}</dd>
            </div>
            <div>
              <dt>{t('breaks')}</dt>
              <dd>{formatDuration(totalBreakMin)}</dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  );
}
