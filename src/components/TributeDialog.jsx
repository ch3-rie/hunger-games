import { useState } from 'react';
import Modal from './Modal.jsx';
import Avatar from './Avatar.jsx';
import { shrinkPhoto } from './photo.js';
import { GENDERS } from '../engine/text.js';
import { teamName } from '../data/defaults.js';

export default function TributeDialog({ game, patch, tribute, onClose }) {
  const [error, setError] = useState('');
  const set = (change) => patch((g) => ({ tributes: g.tributes.map((t) => (t.id === tribute.id ? { ...t, ...change } : t)) }));

  async function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { set({ photo: await shrinkPhoto(file) }); setError(''); } catch { setError('Could not read that photo. Use a JPG, PNG or WebP file.'); }
  }

  return (
    <Modal title={tribute.name || 'New tribute'} onClose={onClose}>
      <div className="photo-edit">
        <Avatar tribute={tribute} teamIndex={game.teams.findIndex((t) => t.id === tribute.teamId)} />
        <div>
          <label className="btn file-btn">{tribute.photo ? 'Change photo' : 'Add photo'}<input type="file" accept="image/*" onChange={pick} /></label>
          {tribute.photo && <button type="button" className="btn quiet" onClick={() => set({ photo: '' })}>Remove photo</button>}
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <label className="field">Name<input value={tribute.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} /></label>
      <div className="two">
        <label className="field">Gender
          <select value={tribute.pronoun} onChange={(e) => set({ pronoun: e.target.value })}>
            <option value="they" disabled hidden>Choose</option>
            {Object.entries(GENDERS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label className="field">{game.rules.teamWord.trim() || 'Team'}
          <select value={tribute.teamId} onChange={(e) => set({ teamId: e.target.value })}>
            {game.teams.map((t) => <option key={t.id} value={t.id}>{teamName(game, t.id)}</option>)}
          </select>
        </label>
      </div>
      <div className="field">Training score
        <label className="check"><input type="checkbox" checked={!tribute.score} onChange={(e) => set({ score: e.target.checked ? null : tribute.skill || 6 })} /> <span>Random for each game</span></label>
        {tribute.score ? (
          <label className="score-pick"><b>{tribute.score}</b> out of 12
            <input type="range" min="1" max="12" value={tribute.score} aria-label="Training score" onChange={(e) => set({ score: Number(e.target.value) })} />
          </label>
        ) : <small>Career districts usually score 8 to 10. Most others score 3 to 7, with a rare surprise.</small>}
      </div>
      <div className="modal-actions">
        <button type="button" className="btn quiet" onClick={() => { patch((g) => ({ tributes: g.tributes.filter((t) => t.id !== tribute.id) })); onClose(); }}>Remove tribute</button>
      </div>
    </Modal>
  );
}
