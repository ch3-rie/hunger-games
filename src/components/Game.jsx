import { useCallback, useEffect, useRef, useState } from 'react';
import Ring from './Ring.jsx';
import Avatar from './Avatar.jsx';
import Results from './Results.jsx';
import { parseText } from '../engine/text.js';
import { teamName, tradeOf } from '../data/defaults.js';
import { ordinal } from '../data/arenas.js';
import { cannon } from './cannon.js';

export function EventText({ text, people, outIds = [] }) {
  return parseText(text, people).map((p, i) => (typeof p === 'string' ? p
    : <b key={i} className={outIds.includes(p.tribute.id) ? 'name-out' : ''}>{p.tribute.name}</b>));
}

export default function Game({ game, run, onAgain, onExit }) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const [seconds, setSeconds] = useState(6);
  const [lit, setLit] = useState([]);
  const heading = useRef(null);
  const last = run.rounds.length + 1; // Step 0 is the reaping.
  const done = step >= last;
  const round = done || !step ? null : run.rounds[step - 1];
  const [sound, setSound] = useState(false);
  const { arena } = run;
  const teamIndex = Object.fromEntries(game.teams.map((t, i) => [t.id, i]));

  const go = useCallback((to) => {
    setLit([]);
    setStep(Math.max(0, Math.min(last, to)));
  }, [last]);

  // Bring the new round into view and tell screen readers about it.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  // One cannon shot for each tribute lost this round.
  useEffect(() => {
    const shots = round ? round.events.flatMap((e) => e.out).length : 0;
    return sound && shots ? cannon(shots) : undefined;
  }, [round, sound]);

  useEffect(() => {
    if (!auto || done) return undefined;
    const timer = setTimeout(() => go(step + 1), seconds * 1000);
    return () => clearTimeout(timer);
  }, [auto, seconds, step, done, go]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea, dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') go(step + 1);
      if (e.key === 'ArrowLeft') go(step - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, go]);

  const alive = done ? run.winners.map((w) => w.id) : round ? round.aliveIds : run.tributes.map((t) => t.id);
  const justOut = !round ? [] : round.events.flatMap((e) => e.out);
  const night = round?.kind === 'night';

  const phase = done ? 'end' : round?.kind || 'reaping';
  const cannons = game.rules.tone === 'tame' ? '' : justOut.length === 1 ? 'A cannon fires once.' : `A cannon fires ${justOut.length} times.`;

  return (
    <div className="app" data-phase={phase} style={{ '--day': arena.tint[0], '--day-stage': arena.tint[1] }}>
      <section className="stage">
        <p className="broadcast">{arena.games ? `The ${ordinal(arena.games)} Hunger Games` : 'The Hunger Games'}<span>{arena.name}</span></p>
        <Ring tributes={run.tributes} teams={game.teams} aliveIds={alive} justOut={justOut} lit={done ? alive : lit} arena={arena.id} hour={round?.hour} danger={phase === 'disaster'}>
          {done && <div className="winner-faces">{run.winners.slice(0, 4).map((w) => <Avatar key={w.id} tribute={w} teamIndex={teamIndex[w.teamId]} />)}</div>}
        </Ring>
        <p className="count"><strong>{alive.length}</strong> {done ? (alive.length === 1 ? 'victor' : 'victors') : 'tributes remain'}</p>
      </section>

      <main className="panel">
        {done ? <Results game={game} run={run} heading={heading} /> : !round ? (
          <>
            <h1 ref={heading} tabIndex={-1} className="round-title">The reaping</h1>
            <p className="intro">These are the tributes. The number is their training score out of 12.</p>
            <div className="reaping">
              {game.teams.filter((team) => run.tributes.some((t) => t.teamId === team.id)).map((team) => (
                <section key={team.id}>
                  <h2>{teamName(game, team.id)} <small>{tradeOf(game, team.id)}</small></h2>
                  <ul>
                    {run.tributes.filter((t) => t.teamId === team.id).map((t) => (
                      <li key={t.id}><Avatar tribute={t} teamIndex={teamIndex[t.teamId]} /><b>{t.name}</b><span className="score">{t.score}</span></li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </>
        ) : (
          <>
            <h1 ref={heading} tabIndex={-1} className="round-title">{round.title}</h1>
            {round.intro && <p className="intro">{round.intro}</p>}
            <ol className="feed">
              {round.events.map((e, i) => (
                <li key={`${step}-${i}`} className={e.out.length ? 'deadly' : ''} onMouseEnter={() => setLit(e.people.map((p) => p.id))} onMouseLeave={() => setLit([])}>
                  <span className="faces">{e.people.map((p) => <Avatar key={p.id} tribute={p} teamIndex={teamIndex[p.teamId]} out={e.out.includes(p.id)} />)}</span>
                  <p><EventText text={e.text} people={e.people} outIds={e.out} /></p>
                </li>
              ))}
            </ol>
            {justOut.length > 0 && cannons && <p className="cannons">{cannons}</p>}
            {round.fallen.length > 0 && (
              <section className="fallen">
                <h2>{night ? 'The fallen' : 'Lost since last night'}</h2>
                {night && <p>The anthem plays, and their faces appear in the sky.</p>}
                <ul>
                  {round.fallen.map((t) => (
                    <li key={t.id}><Avatar tribute={t} teamIndex={teamIndex[t.teamId]} /><b>{t.name}</b><span>{teamName(game, t.teamId)}</span></li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="controls">
        <button type="button" className="btn quiet" onClick={onExit}>Edit cast</button>
        <button type="button" className="btn quiet" aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? 'Sound on' : 'Sound off'}</button>
        <span className="spacer" />
        <button type="button" className="btn" disabled={step === 0} onClick={() => { setAuto(false); go(step - 1); }}>Back</button>
        {done
          ? <button type="button" className="btn gold" onClick={onAgain}>Play again</button>
          : (
            <>
              <button type="button" className="btn gold" onClick={() => go(step + 1)}>{!step ? 'Enter the arena' : step === last - 1 ? 'See the victor' : 'Next'}</button>
              <button type="button" className="btn" aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto ? 'Pause' : 'Autoplay'}</button>
              {auto && (
                <select aria-label="Autoplay speed" value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
                  <option value="10">Slow</option><option value="6">Normal</option><option value="3">Fast</option>
                </select>
              )}
              <button type="button" className="btn quiet" onClick={() => { setAuto(false); go(last); }}>Skip to end</button>
            </>
          )}
      </footer>
    </div>
  );
}
