import { useState } from 'react';
import EventDialog from './EventDialog.jsx';
import { BUILT_IN_EVENTS } from '../data/events.js';
import { plainText } from '../engine/text.js';

const PHASES = { start: 'Bloodbath', day: 'Day', night: 'Night', feast: 'Feast', disaster: 'Gamemaker danger' };
const LETTERS = [...'ABCDEF'].map((name) => ({ name, pronoun: 'they' }));

export default function EventsPanel({ game, patch }) {
  const [phase, setPhase] = useState('day');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const off = new Set(game.disabledEvents);
  const builtIn = game.rules.customOnly && game.customEvents.length ? [] : BUILT_IN_EVENTS;
  const shown = [...game.customEvents, ...builtIn].filter((e) => e.phases.includes(phase)
    && (!e.arena || e.arena === game.rules.arena) && (!e.tone || e.tone === game.rules.tone)
    && plainText(e.text, LETTERS).toLowerCase().includes(search.toLowerCase()));
  const setOff = (ids, value) => patch((g) => {
    const next = new Set(g.disabledEvents);
    ids.forEach((id) => (value ? next.add(id) : next.delete(id)));
    return { disabledEvents: [...next] };
  });
  const save = (event) => {
    patch((g) => ({ customEvents: g.customEvents.some((e) => e.id === event.id) ? g.customEvents.map((e) => (e.id === event.id ? event : e)) : [event, ...g.customEvents] }));
    setPhase((p) => (event.phases.includes(p) ? p : event.phases[0]));
    setEditing(null);
  };

  return (
    <>
      <p className="hint">These are the events that can happen with your current arena and tone. Untick any you don’t want, or write your own.{game.rules.arena === 'random' && ' Pick an arena in Rules to also see its own events.'}</p>
      <div className="toolbar">
        <button type="button" className="btn gold" onClick={() => setEditing({})}>Write an event</button>
        <select aria-label="Part of the game" value={phase} onChange={(e) => setPhase(e.target.value)}>
          {Object.entries(PHASES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <input type="search" aria-label="Search events" placeholder="Search events" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button type="button" className="btn quiet" disabled={!shown.length} onClick={() => setOff(shown.map((e) => e.id), shown.some((e) => !off.has(e.id)))}>
          {shown.some((e) => !off.has(e.id)) ? 'Untick these' : 'Tick these'}
        </button>
      </div>
      {game.customEvents.length > 0 && (
        <label className="check"><input type="checkbox" checked={game.rules.customOnly} onChange={(e) => patch((g) => ({ rules: { ...g.rules, customOnly: e.target.checked } }))} /> Use only the events I wrote</label>
      )}
      <ul className="event-list">
        {shown.map((e) => (
          <li key={e.id}>
            <label className="check">
              <input type="checkbox" checked={!off.has(e.id)} onChange={(x) => setOff([e.id], !x.target.checked)} />
              <span>{plainText(e.text, LETTERS)}</span>
            </label>
            {e.out.length > 0 && <span className="out-tag">{e.out.map((i) => LETTERS[i].name).join(', ')} out</span>}
            {e.custom && <button type="button" className="link" onClick={() => setEditing(e)}>Edit</button>}
          </li>
        ))}
      </ul>
      {!shown.length && <p className="hint">{search ? 'No events match your search.' : 'No events here yet. Write one to add it.'}</p>}
      {editing && <EventDialog event={editing} phases={PHASES} onSave={save} onClose={() => setEditing(null)}
        onDelete={() => { patch((g) => ({ customEvents: g.customEvents.filter((e) => e.id !== editing.id) })); setEditing(null); }} />}
    </>
  );
}
