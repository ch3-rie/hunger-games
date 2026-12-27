import { useCallback, useEffect, useRef, useState } from 'react';
import Ring from './Ring.jsx';
import Avatar from './Avatar.jsx';
import Modal from './Modal.jsx';
import Results from './Results.jsx';
import EventText from './EventText.jsx';
import StoryLog from './StoryLog.jsx';
import { teamName, tradeOf } from '../data/defaults.js';
import { ordinal } from '../data/arenas.js';
import { cannon } from './cannon.js';

const outsIn = (events) => events.flatMap((e) => e.out);
// Each event is one beat. The cannons and the fallen are the last beat of a round.
const beatsIn = (round) => round.events.length + (outsIn(round.events).length || round.fallen.length ? 1 : 0);

export default function Game({ game, run, onAgain, onExit, onFinish }) {
  const last = run.rounds.length + 1; // Step 0 is the reaping, the last step is the results.
  const [{ step, beat }, setPlace] = useState({ step: 0, beat: 0 });
  const [auto, setAuto] = useState(false);
  const [seconds, setSeconds] = useState(3.5);
  const [sound, setSound] = useState(false);
  const [settled, setSettled] = useState('');
  const [story, setStory] = useState(false);
  const [pointed, setPointed] = useState(null);
  const heading = useRef(null);
  const feed = useRef(null);
  const heard = useRef('');
  const { arena } = run;

  const done = step >= last;
  const round = done || !step ? null : run.rounds[step - 1];
  const beats = round ? beatsIn(round) : 0;
  // Only what has been revealed is ever passed on, so nothing on the page gives away the rest.
  const shown = round ? round.events.slice(0, beat) : [];
  const closing = round && beat > round.events.length;
  const newest = shown.at(-1);
  // Give people time to read an event before the names, ring and count show who fell.
  const place = `${step}-${beat}`;
  const told = closing || settled === place;
  const lostSoFar = outsIn(told ? shown : shown.slice(0, -1));
  const before = step > 1 && !done ? run.rounds[step - 2].aliveIds : run.tributes.map((t) => t.id);
  const alive = done ? run.winners.map((w) => w.id) : before.filter((id) => !lostSoFar.includes(id));
  const lit = done ? alive : (pointed || (closing ? null : newest))?.people.map((p) => p.id) || [];
  const teamIndex = Object.fromEntries(game.teams.map((t, i) => [t.id, i]));

  const next = useCallback(() => {
    setPointed(null);
    setPlace((at) => {
      if (at.step >= last) return at;
      const total = at.step ? beatsIn(run.rounds[at.step - 1]) : 0;
      return at.beat < total ? { ...at, beat: at.beat + 1 } : { step: at.step + 1, beat: 1 };
    });
  }, [last, run]);
  const back = useCallback(() => {
    setPointed(null);
    setAuto(false);
    setPlace((at) => {
      if (at.step < last && at.beat > 1) return { ...at, beat: at.beat - 1 };
      const to = Math.max(0, at.step - 1);
      return { step: to, beat: to ? beatsIn(run.rounds[to - 1]) : 0 };
    });
  }, [last, run]);

  // A new round starts at the top. A new event is brought into view.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  useEffect(() => {
    if (beat < 2) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    feed.current?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }, [step, beat]);

  useEffect(() => { if (done) onFinish(); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!auto || done || story) return undefined;
    const timer = setTimeout(next, seconds * 1000);
    return () => clearTimeout(timer);
  }, [auto, seconds, step, beat, done, story, next]);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(place), 1300);
    return () => clearTimeout(timer);
  }, [place]);

  // A cannon for each tribute lost in the event that was just told.
  useEffect(() => {
    if (!told || heard.current === place) return undefined;
    heard.current = place;
    const shots = !closing && newest ? newest.out.length : 0;
    return sound && shots ? cannon(shots) : undefined;
  }, [place, told, sound, closing, newest]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea, dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, back]);

  const phase = done ? 'end' : round?.kind || 'reaping';
  const toldRounds = done ? run.rounds : [...run.rounds.slice(0, Math.max(0, step - 1)), ...(round ? [{ ...round, events: shown }] : [])];

  return (
    <div className="app" data-phase={phase} style={{ '--day': arena.tint[0], '--day-stage': arena.tint[1] }}>
      <section className="stage">
        <p className="broadcast">{arena.games ? `The ${ordinal(arena.games)} Hunger Games` : 'The Hunger Games'}<span>{arena.name}</span></p>
        <Ring tributes={run.tributes} teams={game.teams} aliveIds={alive} justOut={lostSoFar} lit={lit} arena={arena.id} hour={round?.hour} danger={phase === 'disaster'}>
          {done && <div className="winner-faces">{run.winners.slice(0, 4).map((w) => <Avatar key={w.id} tribute={w} teamIndex={teamIndex[w.teamId]} />)}</div>}
        </Ring>
        <p className="count"><strong>{alive.length}</strong> {done ? (alive.length === 1 ? 'victor' : 'victors') : 'tributes remain'}</p>
      </section>

      <main className="panel">
        <div className="game-top">
          <button type="button" className="btn quiet" onClick={onExit}>Edit cast</button>
          <button type="button" className="btn quiet" aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? 'Sound on' : 'Sound off'}</button>
          {!done && <button type="button" className="btn" onClick={() => setStory(true)}>Story so far</button>}
        </div>

        {done && <Results game={game} run={run} heading={heading} />}

        {phase === 'reaping' && (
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
        )}

        {round && (
          <>
            <h1 ref={heading} tabIndex={-1} className="round-title">{round.title}</h1>
            {round.intro && <p className="intro">{round.intro}</p>}
            <div ref={feed} className="feed" aria-live="polite">
              {shown.map((e, i) => (
                <div key={`${step}-${i}`} className={`event${!closing && i === shown.length - 1 ? ' is-new' : ''}`} onMouseEnter={() => setPointed(e)} onMouseLeave={() => setPointed(null)}>
                  <span className="faces">{e.people.map((p) => <Avatar key={p.id} tribute={p} teamIndex={teamIndex[p.teamId]} out={lostSoFar.includes(p.id)} />)}</span>
                  <p><EventText event={e} outIds={lostSoFar} /></p>
                </div>
              ))}
              {closing && (
                <section className="closing">
                  {lostSoFar.length > 0 && game.rules.tone !== 'tame' && <p className="cannons">{lostSoFar.length === 1 ? 'A cannon fires once.' : `A cannon fires ${lostSoFar.length} times.`}</p>}
                  {round.fallen.length > 0 && (
                    <div className="fallen">
                      <h2>{round.kind === 'night' ? 'The fallen' : 'Lost since last night'}</h2>
                      {round.kind === 'night' && <p>The anthem plays, and their faces appear in the sky.</p>}
                      <ul>
                        {round.fallen.map((t) => (
                          <li key={t.id}><Avatar tribute={t} teamIndex={teamIndex[t.teamId]} /><b>{t.name}</b><span>{teamName(game, t.teamId)}</span></li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="controls">
        <button type="button" className="btn" disabled={step === 0} onClick={back}>Back</button>
        {done ? <button type="button" className="btn gold" onClick={onAgain}>Play again</button> : (
          <>
            <button type="button" className="btn gold" onClick={next}>{step ? 'Next' : 'Enter the arena'}</button>
            <button type="button" className="btn" aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto ? 'Pause' : 'Autoplay'}</button>
            {auto && (
              <select aria-label="Autoplay speed" value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
                <option value="6">Slow</option><option value="3.5">Normal</option><option value="1.8">Fast</option>
              </select>
            )}
            <span className="spacer" />
            {round && <button type="button" className="btn quiet" disabled={beat >= beats} onClick={() => setPlace({ step, beat: beats })}>Show whole round</button>}
            <button type="button" className="btn quiet" onClick={() => { setAuto(false); setPlace({ step: last, beat: 0 }); }}>Skip to end</button>
          </>
        )}
      </footer>

      {story && (
        <Modal title="Story so far" wide onClose={() => setStory(false)}>
          <StoryLog rounds={toldRounds} tributes={run.tributes} />
        </Modal>
      )}
    </div>
  );
}
