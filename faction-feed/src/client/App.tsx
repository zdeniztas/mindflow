import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { FACTIONS, FACTION_IDS, NATION } from '../shared/content';
import type { FactionId, StateResponse } from '../shared/types';
import { api, ApiFailure } from './api';

/** ---------- small pieces ---------- */

function Countdown({ until }: { until: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, until - now);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  if (ms === 0) return <span>locking…</span>;
  if (h > 0) return <span>{h}h {m}m</span>;
  return <span>{m}:{String(s).padStart(2, '0')}</span>;
}

function unrestFace(u: number): string {
  if (u < 25) return '😌';
  if (u < 45) return '😐';
  if (u < 70) return '😠';
  return '🔥';
}

function unrestColor(u: number): string {
  if (u < 25) return '#7ed957';
  if (u < 45) return '#ffd166';
  if (u < 70) return '#ff9a5c';
  return '#ff6b6b';
}

/** The dominant bloc, for the cosmetic "national leaning" dial. */
function leaning(state: StateResponse): { id: FactionId; strong: boolean } {
  const sorted = [...FACTION_IDS].sort(
    (a, b) => state.world.factions[b].influence - state.world.factions[a].influence
  );
  const first = sorted[0]!;
  const gap = state.world.factions[first].influence - state.world.factions[sorted[1]!].influence;
  return { id: first, strong: gap >= 8 };
}

/** ---------- app ---------- */

export function App() {
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const next = await api.state();
      setState(next);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiFailure ? e.message : 'Reconnecting…');
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = setInterval(() => void refresh(), 20_000);
    return () => clearInterval(interval);
  }, [refresh]);

  const showToast = useCallback((text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const vote = useCallback(
    async (i: number) => {
      if (!state) return;
      const prev = state.myVote;
      try {
        // Optimistic paint, then reconcile with the server.
        setState((s) => {
          if (!s) return s;
          const tally = [...s.world.decision.tally];
          if (prev !== null) tally[prev] = Math.max(0, (tally[prev] ?? 1) - 1);
          tally[i] = (tally[i] ?? 0) + 1;
          return { ...s, myVote: i, world: { ...s.world, decision: { ...s.world.decision, tally } } };
        });
        await api.vote(i);
        if (prev === null) showToast('Vote counted. The cycle resolves on the hour.');
        await refresh();
      } catch (e) {
        showToast(e instanceof ApiFailure ? e.message : 'Vote failed — try again.');
        await refresh();
      }
    },
    [state, refresh, showToast]
  );

  if (!state) {
    return (
      <div className="shell loading">
        <div className="load-emblem">{NATION.emblem}</div>
        <div className="load-title">{NATION.name.toUpperCase()}</div>
        <div className="load-sub">{error ?? 'Convening the council…'}</div>
      </div>
    );
  }

  const { world } = state;
  const d = world.decision;
  const total = d.tally.reduce((a, b) => a + b, 0);
  const lean = leaning(state);
  const leanInfo = FACTIONS[lean.id];

  return (
    <div className="shell" style={{ ['--lean' as string]: lean.strong ? leanInfo.color : 'var(--line)' }}>
      {/* header */}
      <header className="head">
        <div className="head-left">
          <span className="head-emblem" style={{ textShadow: lean.strong ? `0 0 18px ${leanInfo.color}` : 'none' }}>
            {NATION.emblem}
          </span>
          <div>
            <div className="head-name">{NATION.name}</div>
            <div className="head-lean">
              {lean.strong ? (
                <>leaning {leanInfo.icon} <b style={{ color: leanInfo.color }}>{leanInfo.name}</b></>
              ) : (
                'the blocs stand balanced'
              )}
            </div>
          </div>
        </div>
        <div className="head-right">
          <span className="chip">Cycle {world.cycle}</span>
          <span className="chip strong">⏳ <Countdown until={world.cycleEndsAt} /></span>
        </div>
      </header>

      <main className="content">
        {/* last cycle recap */}
        {world.lastRecap && (
          <section className="recap">
            <div className="recap-tag">Last cycle</div>
            <div className="recap-head">
              <span className="recap-icon">{world.lastRecap.icon}</span>
              <span className="recap-headline">{world.lastRecap.headline}</span>
            </div>
            {world.lastRecap.lines.length > 0 && (
              <div className="recap-lines">
                {world.lastRecap.lines.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* current decision */}
        <section className={`decision kind-${d.kind}`}>
          <div className="decision-badge">
            {d.kind === 'crisis' && '🚨 '}
            {d.badge}
            <span className="decision-lock">
              · locks in <Countdown until={world.cycleEndsAt} />
            </span>
          </div>
          <h2 className="decision-title">{d.title}</h2>
          <p className="decision-text">{d.text}</p>
          <div className="options">
            {d.options.map((opt, i) => {
              const votes = d.tally[i] ?? 0;
              const pct = total > 0 ? Math.round((votes / total) * 100) : 0;
              const mine = state.myVote === i;
              return (
                <button key={i} className={`option ${mine ? 'mine' : ''}`} onClick={() => void vote(i)}>
                  <div className="option-row">
                    <span className="option-icon">{opt.icon}</span>
                    <span className="option-label">
                      {opt.label}
                      {mine && <span className="mine-tag"> ✓ your vote</span>}
                    </span>
                    {total > 0 && <span className="option-pct">{pct}%</span>}
                  </div>
                  <div className="option-detail">
                    {opt.detail}
                    {opt.favors.length > 0 && (
                      <span className="option-favors">
                        {' · favors '}
                        {opt.favors.map((f) => (
                          <span key={f} style={{ color: FACTIONS[f].color }}>
                            {FACTIONS[f].icon} {FACTIONS[f].name}
                          </span>
                        )).reduce<ReactNode[]>((acc, el, idx) => (idx === 0 ? [el] : [...acc, ' & ', el]), [])}
                      </span>
                    )}
                  </div>
                  {total > 0 && (
                    <div className="option-bar">
                      <div className="option-fill" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="decision-foot">
            {total} vote{total === 1 ? '' : 's'} this cycle
            {!state.loggedIn && ' · log in to Reddit to vote'}
            {state.voter && state.voter.streak > 1 && ` · 🔥 your ${state.voter.streak}-cycle streak`}
          </div>
        </section>

        {/* stat panel */}
        <section className="stats">
          <div className="stat-chips">
            <div className="stat-chip">🌾 <b>{world.resources.food}</b><small>food</small></div>
            <div className="stat-chip">⚒️ <b>{world.resources.materials}</b><small>materials</small></div>
            <div className="stat-chip">📚 <b>{world.resources.knowledge}</b><small>knowledge</small></div>
            <div className="stat-chip">🛡️ <b>{world.defense}</b><small>defense</small></div>
          </div>
          <div className="unrest">
            <div className="unrest-head">
              <span>{unrestFace(world.unrest)} Unrest</span>
              <b style={{ color: unrestColor(world.unrest) }}>{world.unrest}</b>
            </div>
            <div className="meter">
              <div
                className="meter-fill"
                style={{ width: `${world.unrest}%`, background: unrestColor(world.unrest) }}
              />
              <span className="meter-mark" title="Crisis threshold" />
            </div>
          </div>
          <div className="factions">
            {FACTION_IDS.map((id) => {
              const f = FACTIONS[id];
              const st = world.factions[id];
              return (
                <div key={id} className="faction" title={f.creed}>
                  <span className="faction-name">
                    {f.icon} {f.name}
                  </span>
                  <div className="meter slim">
                    <div className="meter-fill" style={{ width: `${st.influence}%`, background: f.color }} />
                  </div>
                  <span className="faction-num" style={{ color: f.color }}>
                    {st.influence}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* history */}
        <section className="logbox">
          <button className="log-toggle" onClick={() => setLogOpen(!logOpen)}>
            📜 Chronicle {logOpen ? '▾' : '▸'}
          </button>
          {logOpen && (
            <div className="log-list">
              {world.log.map((e, i) => (
                <div key={i} className="log-row">
                  <span className="log-cycle">c{e.cycle}</span>
                  <span className="log-icon">{e.icon}</span>
                  <span className="log-text">{e.text}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
