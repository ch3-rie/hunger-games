import { parseText } from '../engine/text.js';

export default function EventText({ event, outIds = event.out || [] }) {
  return parseText(event.text, event.people, event.refs).map((p, i) => (typeof p === 'string' ? p
    : <b key={i} className={outIds.includes(p.tribute.id) ? 'name-out' : ''}>{p.tribute.name}</b>));
}
