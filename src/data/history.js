// Finished games are kept in this browser so their stories can be read again.
const STORE = 'last-tribute-history';
const LIMIT = 20;

export function loadHistory() {
  try {
    const list = JSON.parse(localStorage.getItem(STORE));
    return Array.isArray(list) ? list.filter((g) => g?.id && Array.isArray(g.rounds) && Array.isArray(g.tributes) && Array.isArray(g.standings)) : [];
  } catch {
    return [];
  }
}

export function saveHistory(list) {
  // If storage is full, drop the oldest games until it fits.
  for (let keep = list.slice(0, LIMIT); ; keep = keep.slice(0, -1)) {
    try {
      localStorage.setItem(STORE, JSON.stringify(keep));
      return keep;
    } catch {
      if (!keep.length) return list;
    }
  }
}

// Photos are left out to save space. unpack() takes them from the current cast.
const packRefs = (refs = {}) => Object.fromEntries(Object.entries(refs).map(([k, v]) => [k, v?.id ? { id: v.id } : v]));
const packEvent = (e) => ({ ...e, people: e.people.map((p) => p.id), refs: packRefs(e.refs) });

export function packGame(game, run) {
  return {
    id: `${Date.now()}-${run.seed}`, at: Date.now(), seed: run.seed,
    arena: { id: run.arena.id, name: run.arena.name, games: run.arena.games },
    rules: { tone: game.rules.tone, winner: game.rules.winner, teamWord: game.rules.teamWord },
    teams: game.teams,
    tributes: run.tributes.map(({ photo, ...t }) => t),
    winners: run.winners.map((w) => w.id),
    rounds: run.rounds.map((r) => ({ ...r, aliveIds: undefined, events: r.events.map(packEvent), fallen: r.fallen.map((t) => t.id) })),
    standings: run.standings.map((s) => ({ ...(s.people ? packEvent(s) : s), tribute: s.tribute.id })),
  };
}

export function unpackGame(saved, currentTributes = []) {
  const photos = new Map(currentTributes.map((t) => [t.id, t.photo]));
  const people = new Map(saved.tributes.map((t) => [t.id, { ...t, photo: photos.get(t.id) || '' }]));
  const refs = (r = {}) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v?.id ? people.get(v.id) : v]));
  const event = (e) => ({ ...e, people: e.people.map((id) => people.get(id)), refs: refs(e.refs) });
  return {
    ...saved,
    tributes: [...people.values()],
    winners: saved.winners.map((id) => people.get(id)),
    rounds: saved.rounds.map((r) => ({ ...r, events: r.events.map(event), fallen: r.fallen.map((id) => people.get(id)) })),
    standings: saved.standings.map((s) => ({ ...(s.people ? event(s) : s), tribute: people.get(s.tribute) })),
  };
}
