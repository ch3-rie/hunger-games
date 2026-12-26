import { createRng } from './rng.js';
import { ARENAS, arenaById } from '../data/arenas.js';
import { BUILT_IN_EVENTS, FALLBACK } from '../data/events.js';

// A training score of 6 is average. 12 is twice as strong.
export const strengthOf = (score) => 2 ** (((score || 6) - 6) / 6);
const CAREER_TEAMS = [0, 1, 3]; // Districts 1, 2 and 4
const PACE = { slow: 0.6, normal: 1, fast: 1.7 };
// Roughly what share of the living tributes go out in each kind of round.
const OUT_RATE = { start: 0.3, day: 0.18, night: 0.12, feast: 0.32, disaster: 0.28 };
const MAX_ROUNDS = 400;

// Every event this game may use, given the rules and the switched-off list.
export function eventPool({ rules, customEvents = [], disabledEvents = [] }) {
  const off = new Set(disabledEvents);
  const builtIn = rules.customOnly && customEvents.length ? [] : BUILT_IN_EVENTS;
  return [...builtIn, ...customEvents].filter(
    (e) => !off.has(e.id)
      && (!e.arena || e.arena === rules.arena)
      && (!e.tone || e.tone === rules.tone),
  );
}

/**
 * Plays a whole game and returns { rounds, winners, standings }.
 * The interface only steps through the finished rounds.
 */
export function simulate({ tributes, teams, rules, customEvents, disabledEvents, seed }) {
  const rng = createRng(seed);
  const arena = rules.arena === 'random' ? createRng(`${seed}-arena`).pick(ARENAS) : arenaById(rules.arena);
  const pool = eventPool({ rules: { ...rules, arena: arena.id }, customEvents, disabledEvents });
  const careerTeams = new Set(teams.length >= 12 ? CAREER_TEAMS.map((i) => teams[i].id) : []);
  const isCareer = (t) => careerTeams.has(t.teamId);
  const teamMode = rules.winner === 'team';
  const minAlive = teamMode ? 1 : Math.min(rules.winnerCount || 1, tributes.length);

  let alive = [...tributes];
  const kills = Object.fromEntries(tributes.map((t) => [t.id, 0]));
  const exits = [];
  const rounds = [];
  let quiet = 0;
  let recentlyUsed = [];
  let fallenToday = [];

  let lastDisaster = null;

  const strength = (t) => strengthOf(t.score);
  const oneTeamLeft = () => new Set(alive.map((t) => t.teamId)).size <= 1;
  const finished = () => (teamMode ? oneTeamLeft() : alive.length <= minAlive);

  function takeWeighted(list, weight) {
    let roll = rng.next() * list.reduce((sum, t) => sum + weight(t), 0);
    const i = list.findIndex((t) => (roll -= weight(t)) <= 0);
    return list.splice(i < 0 ? list.length - 1 : i, 1)[0];
  }

  function chooseEvent(options) {
    const fresh = options.filter((e) => !recentlyUsed.includes(e.id));
    const event = rng.pick(fresh.length ? fresh : options);
    recentlyUsed = [event.id, ...recentlyUsed].slice(0, 40);
    return event;
  }

  // Fills the event's roles. Stronger tributes tend to win fights.
  function castEvent(event, waiting) {
    const rest = [...waiting];
    const people = Array(event.n);
    for (const i of event.careers || []) {
      const careers = rest.filter(isCareer);
      if (!careers.length) return null;
      people[i] = takeWeighted(careers, () => 1);
      rest.splice(rest.indexOf(people[i]), 1);
    }
    const roles = [...Array(event.n).keys()];
    const outRoles = roles.filter((i) => event.out.includes(i));
    const byRoles = roles.filter((i) => event.by.includes(i) && !event.out.includes(i));
    for (const i of byRoles) people[i] ||= takeWeighted(rest, strength);
    for (const i of outRoles) {
      if (people[i]) {
        if (byRoles.some((b) => people[b].teamId === people[i].teamId)) return null;
        continue;
      }
      const attackers = byRoles.map((b) => people[b].teamId);
      const rivals = rest.filter((t) => !attackers.includes(t.teamId));
      const protect = attackers.length && (teamMode || (rules.loyalTeams && !oneTeamLeft()));
      if (protect && !rivals.length) return null;
      const from = protect ? rivals : [...rest];
      const chosen = takeWeighted(from, (t) => 1 / strength(t));
      rest.splice(rest.indexOf(chosen), 1);
      people[i] = chosen;
    }
    for (const i of roles) if (!people[i]) people[i] = takeWeighted(rest, () => 1);
    return people;
  }

  function playRound(kind, day) {
    const disaster = kind === 'disaster' ? rng.pick(arena.disasters.length > 1 ? arena.disasters.filter((x) => x !== lastDisaster) : arena.disasters) : null;
    if (disaster) lastDisaster = disaster;
    const careers = alive.filter(isCareer).length;
    const inPhase = pool.filter((e) => e.phases.includes(kind) && (!e.disaster || e.disaster === disaster?.id)
      && (e.careers?.length || 0) <= careers);
    const deadly = inPhase.filter((e) => e.out.length);
    const calm = inPhase.filter((e) => !e.out.length);
    let waiting = rng.shuffle(alive);
    const before = alive.length;

    let quota = Math.round(before * OUT_RATE[kind] * (PACE[rules.pace] || 1) * (0.6 + rng.next() * 0.8));
    if (kind !== 'night' || quiet >= 1) quota = Math.max(1, quota);
    quota = Math.min(quota, before - minAlive);

    const events = [];
    const use = (event, people) => {
      waiting = waiting.filter((t) => !people.includes(t));
      events.push({ text: event.text, people, out: event.out.map((i) => people[i].id), by: event.by.map((i) => people[i].id) });
    };

    let tries = 0;
    while (quota > 0 && waiting.length && !finished()) {
      const options = deadly.filter((e) => e.n <= waiting.length && e.out.length <= quota);
      const event = options.length && tries < 30 ? chooseEvent(options) : FALLBACK[rules.tone].out;
      const people = castEvent(event, waiting);
      tries++;
      if (!people) continue;
      use(event, people);
      const gone = event.out.map((i) => people[i]);
      alive = alive.filter((t) => !gone.includes(t));
      quota -= gone.length;
    }
    while (waiting.length) {
      const options = calm.filter((e) => e.n <= waiting.length);
      const event = options.length ? chooseEvent(options) : FALLBACK[rules.tone].safe;
      // Career events fail when no Careers are free. The next pick will fit.
      const people = castEvent(event, waiting);
      if (people) use(event, people);
      else use(FALLBACK[rules.tone].safe, castEvent(FALLBACK[rules.tone].safe, waiting));
    }

    const shown = rng.shuffle(events);
    const label = roundTitle(kind, day, disaster, rules.tone);
    for (const e of shown) {
      for (const id of e.by) kills[id] += e.out.filter((o) => o !== id).length;
      for (const id of e.out) {
        const tribute = tributes.find((t) => t.id === id);
        const exit = { tribute, when: label, text: e.text, people: e.people };
        exits.push(exit);
        fallenToday.push(tribute);
      }
    }
    quiet = alive.length === before ? quiet + 1 : 0;
    const round = {
      kind, day, title: label,
      intro: disaster ? disaster.intro : INTRO[kind],
      hour: disaster?.hour,
      events: shown,
      fallen: [],
      aliveIds: alive.map((t) => t.id),
      kills: { ...kills },
    };
    if (kind === 'night' || finished()) {
      round.fallen = fallenToday;
      fallenToday = [];
    }
    rounds.push(round);
  }

  if (!finished()) playRound('start', 1);
  for (let day = 1; !finished() && rounds.length < MAX_ROUNDS; day++) {
    const feast = rules.feastEvery > 0 && day > 1 && day % rules.feastEvery === 0;
    const disaster = !feast && rules.disasters && day > 1 && rng.next() < (arena.disasterRate || 0.4);
    playRound(feast ? 'feast' : disaster ? 'disaster' : 'day', day);
    if (!finished()) playRound('night', day);
  }

  const standings = [
    ...alive.map((tribute) => ({ tribute, place: 1, kills: kills[tribute.id] })),
    ...[...exits].reverse().map((x, i) => ({
      tribute: x.tribute, place: alive.length + 1 + i, kills: kills[x.tribute.id],
      when: x.when, text: x.text, people: x.people,
    })),
  ];
  return { rounds, winners: alive, standings, seed, teams, arena };
}

const INTRO = {
  start: 'Sixty seconds pass. The gong sounds, and the tributes leave their plates.',
  day: '',
  night: '',
  feast: 'The Gamemakers invite everyone to the Cornucopia, where a table holds what each tribute needs most.',
};

function roundTitle(kind, day, disaster, tone) {
  if (kind === 'start') return tone === 'tame' ? 'The opening rush' : 'The bloodbath';
  if (kind === 'day') return `Day ${day}`;
  if (kind === 'night') return `Night ${day}`;
  if (kind === 'feast') return `Day ${day}: the feast`;
  return `Day ${day}: ${disaster.title}`;
}
