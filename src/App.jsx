import { useEffect, useState } from 'react';
import Setup from './components/Setup.jsx';
import Game from './components/Game.jsx';
import { defaultGame, readGame, isOldExample } from './data/defaults.js';
import { simulate } from './engine/simulate.js';
import { randomSeed } from './engine/rng.js';

const STORE = 'last-tribute';

function loadSaved() {
  try {
    const saved = readGame(JSON.parse(localStorage.getItem(STORE)));
    return isOldExample(saved) ? null : saved;
  } catch {
    return null;
  }
}

export default function App() {
  const [game, setGame] = useState(() => loadSaved() || defaultGame());
  const [run, setRun] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(game));
    } catch {
      // Storage is full or blocked. "Save cast" still works.
    }
  }, [game]);

  function start(seed) {
    // Blank names get a placeholder only for this game.
    const tributes = game.tributes.map((t, i) => ({ ...t, name: t.name.trim() || `Tribute ${i + 1}` }));
    setRun({ ...simulate({ ...game, tributes, seed: seed || randomSeed() }), tributes });
    window.scrollTo(0, 0);
  }

  return run
    ? <Game key={run.seed} game={game} run={run} onAgain={() => start()} onExit={() => { setRun(null); window.scrollTo(0, 0); }} />
    : <Setup game={game} setGame={setGame} onStart={start} />;
}
