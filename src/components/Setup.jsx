import { useRef, useState } from 'react';
import Ring from './Ring.jsx';
import CastPanel from './CastPanel.jsx';
import RulesPanel from './RulesPanel.jsx';
import EventsPanel from './EventsPanel.jsx';
import HistoryPanel from './HistoryPanel.jsx';
import TributeDialog from './TributeDialog.jsx';
import { defaultGame, readGame } from '../data/defaults.js';
import { arenaById, ordinal } from '../data/arenas.js';

const TABS = { cast: 'Tributes', rules: 'Rules', events: 'Events', history: 'History' };

function problemWith(game) {
  if (game.tributes.length < 2) return 'Add at least 2 tributes to start.';
  if (game.rules.winner === 'team' && new Set(game.tributes.map((t) => t.teamId)).size < 2) return 'A team win needs at least 2 teams with tributes in them.';
  if (game.rules.winner === 'solo' && game.rules.winnerCount >= game.tributes.length) return 'There must be more tributes than winners. Change this in Rules.';
  return '';
}

export default function Setup({ game, setGame, onStart, history, setHistory }) {
  const [tab, setTab] = useState('cast');
  const [editing, setEditing] = useState(null);
  const [seed, setSeed] = useState('');
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);
  const problem = problemWith(game);
  const patch = (part) => setGame((g) => ({ ...g, ...(typeof part === 'function' ? part(g) : part) }));
  const arena = game.rules.arena === 'random' ? null : arenaById(game.rules.arena);
  const tribute = game.tributes.find((t) => t.id === editing);

  function saveFile() {
    const name = 'hunger-games-cast.json';
    const url = URL.createObjectURL(new Blob([JSON.stringify(game)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    // Some browsers only download from a link that is on the page.
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    setNotice({ text: `Saving ${name}. Look for it in your downloads folder.` });
  }

  async function openFile(e) {
    const file = e.target.files[0];
    e.target.value = ''; // Lets the same file be opened twice in a row.
    if (!file) return;
    let loaded = null;
    try { loaded = readGame(JSON.parse(await file.text())); } catch { /* handled below */ }
    if (!loaded) {
      setNotice({ text: `${file.name} is not a saved cast. Choose a file made with “Save cast”.`, bad: true });
      return;
    }
    if (game.tributes.length && !window.confirm(`Replace your current cast, rules and events with ${file.name}?`)) return;
    setGame(loaded);
    setTab('cast');
    setNotice({ text: `Opened ${file.name} with ${loaded.tributes.length} tributes.` });
  }

  return (
    <div className="app" data-phase="setup" style={arena && { '--day': arena.tint[0], '--day-stage': arena.tint[1] }}>
      <section className="stage">
        <h1 className="title">{arena?.games ? `The ${ordinal(arena.games)} Hunger Games` : 'The Hunger Games'}</h1>
        <p className="stage-note">{arena ? arena.name : 'The arena is a surprise'}</p>
        <Ring tributes={game.tributes} teams={game.teams} onPick={setEditing} arena={arena?.id || 'random'} />
        <button type="button" className="start" disabled={!!problem} onClick={() => onStart(seed.trim())}>Start the Games</button>
        <p className="stage-note" role="status">{problem || `${game.tributes.length} tributes are ready. Select one to edit.`}</p>
      </section>

      <main className="panel">
        <div className="panel-top">
          <nav className="tabs" aria-label="Set up">
            {Object.entries(TABS).map(([id, label]) => (
              <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>{label}</button>
            ))}
          </nav>
          <div className="file-actions">
            <button type="button" className="btn" onClick={saveFile}>Save cast</button>
            <button type="button" className="btn" onClick={() => fileRef.current.click()}>Open cast</button>
            <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={openFile} />
          </div>
        </div>
        {notice && <p className={`notice${notice.bad ? ' notice-bad' : ''}`} role="status">{notice.text} <button type="button" className="link" onClick={() => setNotice(null)}>Dismiss</button></p>}

        {tab === 'cast' && <CastPanel game={game} patch={patch} onEdit={setEditing} />}
        {tab === 'rules' && <RulesPanel game={game} patch={patch} seed={seed} setSeed={setSeed} onReset={() => { if (window.confirm('Reset the cast, rules and events to the starting example?')) setGame(defaultGame()); }} />}
        {tab === 'history' && <HistoryPanel history={history} setHistory={setHistory} tributes={game.tributes} />}
        {tab === 'events' && <EventsPanel game={game} patch={patch} />}
      </main>

      <div className="mobile-start">
        <button type="button" className="btn gold" disabled={!!problem} onClick={() => onStart(seed.trim())}>Start the Games</button>
      </div>
      {tribute && <TributeDialog key={tribute.id} game={game} patch={patch} tribute={tribute} onClose={() => setEditing(null)} />}
    </div>
  );
}
