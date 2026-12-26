import { useRef, useState } from 'react';
import Modal from './Modal.jsx';
import { newId } from '../data/defaults.js';
import { plainText, playersIn } from '../engine/text.js';

const LETTERS = 'ABCDEF';
// People type A and B in brackets. The engine stores {1} and {2}.
const toStored = (text) => text.replace(/\[([A-F])(?:\s+(they|them|their|themself))?\]/gi,
  (_, l, p) => `{${LETTERS.indexOf(l.toUpperCase()) + 1}${p ? ` ${p.toLowerCase()}` : ''}}`);
const toTyped = (text) => text.replace(/\{(\d+)( \w+)?\}/g, (_, n, p) => `[${LETTERS[n - 1]}${p || ''}]`);
const EXAMPLE = [['Maria', 'she'], ['Leo', 'he'], ['Sam', 'he'], ['Ana', 'she'], ['Ben', 'he'], ['Kit', 'she']].map(([name, pronoun]) => ({ name, pronoun }));

export default function EventDialog({ event, phases, onSave, onDelete, onClose }) {
  const [text, setText] = useState(toTyped(event.text || ''));
  const [when, setWhen] = useState(event.phases || ['day']);
  const [out, setOut] = useState(event.out || []);
  const [by, setBy] = useState(event.by || []);
  const area = useRef(null);

  const stored = toStored(text.trim());
  const n = playersIn(stored);
  const players = [...Array(n).keys()];
  const missing = players.filter((i) => !new RegExp(`\\{${i + 1}[ }]`).test(stored));
  const problem = !text.trim() ? 'Write what happens.'
    : !n ? 'Add at least one tribute, such as [A].'
      : missing.length ? `You used [${LETTERS[n - 1]}], so also use [${LETTERS[missing[0]]}].`
        : !when.length ? 'Choose when it can happen.' : '';
  const toggle = (list, set, v) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function insert(token) {
    const el = area.current;
    const at = el.selectionStart;
    setText(text.slice(0, at) + token + text.slice(el.selectionEnd));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(at + token.length, at + token.length); });
  }

  return (
    <Modal title={event.id ? 'Edit event' : 'Write an event'} onClose={onClose}>
      <label className="field">What happens
        <textarea ref={area} rows="3" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="[A] borrows a book from [B] and loses it." autoFocus />
      </label>
      <div className="tokens">
        {['[A]', '[B]', '[C]', '[A their]', '[A them]'].map((t) => <button key={t} type="button" className="btn small" onClick={() => insert(t)}>{t}</button>)}
      </div>
      {n > 0 && <p className="preview">{plainText(stored, EXAMPLE)}</p>}
      <fieldset className="checks"><legend>When it can happen</legend>
        {Object.entries(phases).map(([id, label]) => <label key={id} className="check"><input type="checkbox" checked={when.includes(id)} onChange={() => toggle(when, setWhen, id)} /> {label}</label>)}
      </fieldset>
      {n > 0 && (
        <fieldset className="checks"><legend>Who is out</legend>
          {players.map((i) => <label key={i} className="check"><input type="checkbox" checked={out.includes(i)} onChange={() => toggle(out, setOut, i)} /> {LETTERS[i]}</label>)}
        </fieldset>
      )}
      {n > 1 && out.some((i) => i < n) && (
        <fieldset className="checks"><legend>Who gets the credit</legend>
          {players.map((i) => <label key={i} className="check"><input type="checkbox" checked={by.includes(i)} onChange={() => toggle(by, setBy, i)} /> {LETTERS[i]}</label>)}
        </fieldset>
      )}
      <div className="modal-actions">
        {event.id && <button type="button" className="btn quiet" onClick={onDelete}>Delete event</button>}
        {problem && <small>{problem}</small>}
        <button type="button" className="btn gold" disabled={!!problem} onClick={() => {
          const outs = out.filter((i) => i < n);
          onSave({ id: event.id || newId(), custom: true, text: stored, n, phases: when, out: outs, by: outs.length ? by.filter((i) => i < n) : [] });
        }}>Save event</button>
      </div>
    </Modal>
  );
}
