import { useState } from 'react';
import EventText from './EventText.jsx';

// The story so far, round by round. It can follow one tribute from start to finish.
export default function StoryLog({ rounds, tributes }) {
  const [who, setWho] = useState('');
  const shown = rounds
    .map((r) => ({ ...r, events: r.events.filter((e) => !who || e.people.some((p) => p.id === who)) }))
    .filter((r) => r.events.length);
  return (
    <div className="story">
      <label className="field inline">Follow
        <select value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="">Everyone</option>
          {tributes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </label>
      {!shown.length && <p className="hint">Nothing has happened yet.</p>}
      {shown.map((r, i) => (
        <section key={i}>
          <h3>{r.title}</h3>
          <ul>{r.events.map((e, j) => <li key={j}><EventText event={e} /></li>)}</ul>
        </section>
      ))}
    </div>
  );
}
