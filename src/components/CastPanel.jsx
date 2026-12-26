import { useState } from 'react';
import Avatar from './Avatar.jsx';
import AddDialog from './AddDialog.jsx';
import { GENDERS } from '../engine/text.js';
import { MAX_TRIBUTES, makeTribute, newId, teamName, tradeOf } from '../data/defaults.js';
import { CASTS } from '../data/casts.js';

export default function CastPanel({ game, patch, onEdit }) {
  const [adding, setAdding] = useState(false);
  const full = game.tributes.length >= MAX_TRIBUTES;
  const word = game.rules.teamWord.trim() || 'Team';
  const update = (id, change) => patch((g) => ({ tributes: g.tributes.map((t) => (t.id === id ? { ...t, ...change } : t)) }));

  const addTo = (teamId) => patch((g) => {
    const last = g.tributes.findLastIndex((t) => t.teamId === teamId);
    const tributes = [...g.tributes];
    tributes.splice(last < 0 ? tributes.length : last + 1, 0, makeTribute(teamId));
    return { tributes };
  });
  const addTeam = () => patch((g) => {
    const team = { id: newId(), name: '' };
    const room = Math.min(2, MAX_TRIBUTES - g.tributes.length);
    return { teams: [...g.teams, team], tributes: [...g.tributes, ...Array.from({ length: room }, () => makeTribute(team.id))] };
  });
  const removeTeam = (id) => patch((g) => ({ teams: g.teams.filter((t) => t.id !== id), tributes: g.tributes.filter((t) => t.teamId !== id) }));
  // Keeps every district the same size and deals the people out again.
  const shuffle = () => patch((g) => {
    const slots = g.tributes.map((t) => t.teamId);
    const people = [...g.tributes];
    for (let i = people.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [people[i], people[j]] = [people[j], people[i]];
    }
    return { tributes: people.map((t, i) => ({ ...t, teamId: slots[i] })) };
  });
  const clear = () => { if (window.confirm('Remove every tribute?')) patch({ teams: [{ id: newId(), name: '' }], tributes: [] }); };
  // Loading a real Games also moves everyone to the arena it was held in.
  const loadCast = (id) => {
    const cast = CASTS.find((c) => c.id === id);
    if (!cast || (game.tributes.length && !window.confirm('Replace your current tributes with this cast?'))) return;
    patch((g) => ({ ...cast.load(), rules: { ...g.rules, teamWord: 'District', ...(cast.arena && { arena: cast.arena }) } }));
  };
  // Two dice make middle scores common and a 12 rare.
  const drawScores = () => patch((g) => ({ tributes: g.tributes.map((t) => ({ ...t, score: 1 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 7) })) }));

  return (
    <>
      <label className="field cast-pick">Load a cast
        <select value="" onChange={(e) => loadCast(e.target.value)}>
          <option value="">Choose a real Games</option>
          {CASTS.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.size})</option>)}
        </select>
      </label>
      <div className="toolbar">
        <button type="button" className="btn gold" disabled={full} onClick={() => setAdding(true)}>Add many at once</button>
        <button type="button" className="btn" onClick={shuffle} disabled={game.tributes.length < 2}>Shuffle</button>
        <button type="button" className="btn" onClick={drawScores} disabled={!game.tributes.length}>Draw training scores</button>
        <button type="button" className="btn" onClick={clear} disabled={!game.tributes.length}>Clear</button>
      </div>
      {full && <p className="hint">You have reached the limit of {MAX_TRIBUTES} tributes.</p>}

      <div className="teams">
        {game.teams.map((team, i) => {
          const name = teamName(game, team.id);
          return (
            <section key={team.id} className="team" aria-label={name}>
              <header>
                <span className="team-title"><input className="team-name" value={team.name} placeholder={`${word} ${i + 1}`} aria-label={`Name of ${name}`} maxLength={30}
                  onChange={(e) => patch((g) => ({ teams: g.teams.map((t) => (t.id === team.id ? { ...t, name: e.target.value } : t)) }))} />
                  <small>{tradeOf(game, team.id)}</small></span>
                <button type="button" className="link" disabled={full} aria-label={`Add a tribute to ${name}`} onClick={() => addTo(team.id)}>Add</button>
                {game.teams.length > 1 && <button type="button" className="link" aria-label={`Remove ${name}`} onClick={() => removeTeam(team.id)}>Remove</button>}
              </header>
              <ul>
                {game.tributes.filter((t) => t.teamId === team.id).map((t) => (
                  <li key={t.id} className="tribute-row">
                    <button type="button" className="face" title="Photo, training score and more" aria-label={`Edit ${t.name || 'unnamed tribute'}`} onClick={() => onEdit(t.id)}><Avatar tribute={t} teamIndex={i} /></button>
                    <input value={t.name} placeholder="Name" aria-label="Tribute name" maxLength={40} onChange={(e) => update(t.id, { name: e.target.value })} />
                    <select value={t.pronoun} className={t.pronoun === 'they' ? 'unset' : undefined} aria-label={`Gender of ${t.name || 'tribute'}`} onChange={(e) => update(t.id, { pronoun: e.target.value })}>
                      <option value="they" disabled hidden>Choose</option>
                      {Object.entries(GENDERS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                    <button type="button" className="remove" aria-label={`Remove ${t.name || 'tribute'}`} title="Remove" onClick={() => patch((g) => ({ tributes: g.tributes.filter((x) => x.id !== t.id) }))}>×</button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <button type="button" className="add-team" disabled={full} onClick={addTeam}>Add a {word.toLowerCase()}</button>
      </div>
      {adding && <AddDialog game={game} patch={patch} onClose={() => setAdding(false)} />}
    </>
  );
}
