import { useEffect, useRef, useState } from 'react';
import Setup from './components/Setup.jsx';
import Game from './components/Game.jsx';
import { defaultGame, readGame, isOldExample } from './data/defaults.js';
import { loadHistory, packGame, saveHistory } from './data/history.js';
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
  const [history, setHistoryState] = useState(loadHistory);
  const setHistory = (list) => setHistoryState(saveHistory(list));
  const finished = useRef(null);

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
    setRun(simulate({ ...game, tributes, seed: seed || randomSeed() }));
    window.scrollTo(0, 0);
  }

  // Going back from the results and forward again saves nothing new.
  function finish() {
    if (finished.current === run) return;
    finished.current = run;
    setHistory([packGame(game, run), ...history]);
  }

  return run
    ? <Game key={run.seed} game={game} run={run} onFinish={finish} onAgain={() => start()} onExit={() => { setRun(null); window.scrollTo(0, 0); }} />
    : <Setup game={game} setGame={setGame} onStart={start} history={history} setHistory={setHistory} />;
}
