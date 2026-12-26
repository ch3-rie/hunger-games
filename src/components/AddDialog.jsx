import { useState } from 'react';
import Modal from './Modal.jsx';
import { shrinkPhoto } from './photo.js';
import { MAX_TRIBUTES, makeTribute, newId } from '../data/defaults.js';

// "Maria, female" sets the gender. Anything else is just a name.
function readLine(line) {
  const m = line.match(/^(.*?),\s*(male|female|m|f|boy|girl|he|she)\s*$/i);
  return m ? { name: m[1].trim(), pronoun: /^(f|g|s)/i.test(m[2]) ? 'she' : 'he' } : { name: line.trim(), pronoun: 'they' };
}

export default function AddDialog({ game, patch, onClose }) {
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState([]);
  const [perTeam, setPerTeam] = useState(2);
  const [replace, setReplace] = useState(true);
  const [error, setError] = useState('');
  const word = (game.rules.teamWord.trim() || 'Team').toLowerCase();

  const people = [...text.split('\n').filter((l) => l.trim()).map(readLine), ...photos];
  const room = MAX_TRIBUTES - (replace ? 0 : game.tributes.length);

  async function pickPhotos(e) {
    const files = [...e.target.files];
    e.target.value = '';
    const added = [];
    const failed = [];
    for (const f of files) {
      try {
        added.push({ name: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40), pronoun: 'they', photo: await shrinkPhoto(f) });
      } catch { failed.push(f.name); }
    }
    setPhotos((p) => [...p, ...added]);
    setError(failed.length ? `Could not read ${failed.join(', ')}. Use JPG, PNG or WebP photos.` : '');
  }

  function add() {
    patch((g) => {
      const size = Math.max(1, perTeam);
      const list = people.slice(0, room);
      const fresh = Array.from({ length: Math.ceil(list.length / size) }, () => ({ id: newId(), name: '' }));
      const tributes = list.map((p, i) => makeTribute(fresh[Math.floor(i / size)].id, p.name.slice(0, 40), p.pronoun, p.photo));
      if (replace) return { teams: fresh, tributes };
      const used = g.teams.filter((t) => g.tributes.some((x) => x.teamId === t.id));
      return { teams: [...used, ...fresh], tributes: [...g.tributes, ...tributes] };
    });
    onClose();
  }

  return (
    <Modal title="Add many at once" onClose={onClose}>
      <label className="field">Names, one per line
        <textarea rows="8" value={text} onChange={(e) => setText(e.target.value)} placeholder={'Maria, female\nLeo, male\nSam, male'} autoFocus />
        <small>Add “, male” or “, female” to set the gender. You can also set it later.</small>
      </label>
      <div className="field">Or start from photos
        <label className="btn file-btn">Choose photos<input type="file" accept="image/*" multiple onChange={pickPhotos} /></label>
        <small>{photos.length ? `${photos.length} photos added. ` : ''}Each file name becomes a tribute’s name.</small>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <label className="field inline">Tributes per {word}
        <input type="number" min="1" max="30" value={perTeam} onChange={(e) => setPerTeam(Math.min(30, Number(e.target.value)))} />
      </label>
      <label className="check"><input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> Replace the current cast</label>
      {people.length > room && <p className="error">Only the first {room} will be added. The limit is {MAX_TRIBUTES}.</p>}
      <div className="modal-actions">
        <button type="button" className="btn gold" disabled={!people.length || room < 1} onClick={add}>
          {people.length ? `Add ${Math.min(people.length, room)} tribute${Math.min(people.length, room) === 1 ? '' : 's'}` : 'Add tributes'}
        </button>
      </div>
    </Modal>
  );
}
