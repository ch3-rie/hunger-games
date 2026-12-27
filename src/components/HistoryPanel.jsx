import { useState } from 'react';
import Results, { winnerLine } from './Results.jsx';
import { unpackGame } from '../data/history.js';
import { ordinal } from '../data/arenas.js';

const dateOf = (at) => new Date(at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function HistoryPanel({ history, setHistory, tributes }) {
  const [openId, setOpenId] = useState(null);
  const saved = history.find((g) => g.id === openId);

  if (saved) {
    const run = unpackGame(saved, tributes);
    return (
      <>
        <button type="button" className="btn past-back" onClick={() => setOpenId(null)}>All past Games</button>
        <Results key={saved.id} game={saved} run={run}>
          <button type="button" className="btn quiet" onClick={() => { setHistory(history.filter((g) => g.id !== saved.id)); setOpenId(null); }}>Delete</button>
        </Results>
      </>
    );
  }
  if (!history.length) return <p className="hint">Finished Games appear here with their full story. Start one to begin your history.</p>;
  return (
    <>
      <p className="hint">Open any finished Games to read what happened. The last 20 are kept in this browser.</p>
      <ul className="past-games">
        {history.map((g) => (
          <li key={g.id}>
            <button type="button" onClick={() => setOpenId(g.id)}>
              <b>{winnerLine(g, unpackGame(g))}</b>
              <span>{g.arena.games ? `${ordinal(g.arena.games)} Hunger Games, ` : ''}{g.arena.name.replace(/^The/, g.arena.games ? 'the' : 'The')}. {g.tributes.length} tributes.</span>
              <small>{dateOf(g.at)}</small>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn quiet" onClick={() => { if (window.confirm('Delete every past Games from this browser?')) setHistory([]); }}>Delete all</button>
    </>
  );
}
