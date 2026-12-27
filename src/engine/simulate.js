import { createRng } from './rng.js';
import { createWorld } from './world.js';
import { scoreFor } from './scores.js';
import { WEAPONS } from './tags.js';
import { ARENAS, arenaById } from '../data/arenas.js';
import { BUILT_IN_EVENTS, FALLBACK } from '../data/events.js';

// A training score of 6 is average. 12 is twice as strong.
export const strengthOf = (score) => 2 ** (((score || 6) - 6) / 6);
const CAREER_TEAMS = [0, 1, 3]; // Districts 1, 2 and 4
const PACE = { slow: 0.6, normal: 1, fast: 1.7 };
// Roughly what share of the living tributes go out in each kind of round.
const OUT_RATE = { start: 0.3, day: 0.18, night: 0.12, feast: 0.32, disaster: 0.28 };
const MAX_ROUNDS = 400;
const NO_TAGS = { need: [], ban: [], gain: [], lose: [], pairs: [], flags: [] };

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
 * Plays a whole game and returns { rounds, winners, standings, tributes }.
 * The interface only steps through the finished rounds.
 */
export function simulate({ tributes: cast, teams, rules, customEvents, disabledEvents, seed }) {
  const rng = createRng(seed);
  const arena = rules.arena === 'random' ? createRng(`${seed}-arena`).pick(ARENAS) : arenaById(rules.arena);
  const pool = eventPool({ rules: { ...rules, arena: arena.id }, customEvents, disabledEvents });
  const districts = (rules.teamWord || '').trim().toLowerCase() === 'district';
  const careerTeams = new Set(teams.length >= 12 && districts ? CAREER_TEAMS.map((i) => teams[i].id) : []);
  const isCareer = (t) => careerTeams.has(t.teamId);
  const scoreRng = createRng(`${seed}-scores`);
  const tributes = cast.map((t) => ({ ...t, score: scoreFor(t, isCareer(t), scoreRng) }));
  const teamMode = rules.winner === 'team';
  const minAlive = teamMode ? 1 : Math.min(rules.winnerCount || 1, tributes.length);

  let alive = [...tributes];
  const oneTeamLeft = () => new Set(alive.map((t) => t.teamId)).size <= 1;
  const finished = () => (teamMode ? oneTeamLeft() : alive.length <= minAlive);
  const world = createWorld({ teamMode, loyalTeams: rules.loyalTeams, rivalsLeft: () => !oneTeamLeft() });
  tributes.forEach((t) => world.add(t, isCareer(t)));

  const kills = Object.fromEntries(tributes.map((t) => [t.id, 0]));
  const exits = [];
  const rounds = [];
  const used = new Map(); // event id -> how often it has happened
  let quiet = 0;
  let lastDisaster = null;
  let fallenToday = [];
  let alliancesOver = false;

  // Being armed helps in a fight. Being hurt or hungry does not.
  const strength = (t) => strengthOf(t.score) * (world.has(t, 'weapon') ? 1.35 : 1)
    * (world.has(t, 'hurt') ? 0.6 : 1) * (world.has(t, 'hungry') ? 0.8 : 1);

  // Every option in a random order, heavier ones usually first.
  const weightedOrder = (list, weight) => list
    .map((item) => ({ item, key: rng.next() ** (1 / weight(item)) }))
    .sort((a, b) => b.key - a.key).map((x) => x.item);

  function fitsAlone(event, i, t) {
    const { need, ban, gain, lose } = event.tags || NO_TAGS;
    return need.every(([p, x]) => p !== i || world.has(t, x))
      && ban.every(([p, x]) => p !== i || !world.has(t, x))
      && lose.every(([p, x]) => p !== i || world.has(t, x))
      && gain.every(([p, x]) => p !== i || x === 'food' || !world.has(t, WEAPONS.includes(x) ? 'weapon' : x));
  }

  function fitsTogether(event, i, a, j, b) {
    let related = false;
    for (const [x, kind, y] of (event.tags || NO_TAGS).pairs) {
      if (!((x === i && y === j) || (x === j && y === i))) continue;
      const [p, q] = x === i ? [a, b] : [b, a];
      if (kind !== '>') related = true;
      if (kind === '=' && !world.allied(p, q)) return false;
      if (kind === '~' && (alliancesOver || !world.canJoin(p, q, alive))) return false;
      if (kind === '/' && !world.canAttack(p, q)) return false;
      if (kind === '#' && p.teamId !== q.teamId) return false;
      if (kind === '@' && (world.of(p).foe?.id !== q.id || !world.canAttack(p, q))) return false;
    }
    const attack = (event.by.includes(i) && event.out.includes(j)) || (event.by.includes(j) && event.out.includes(i));
    // A betrayal is tagged as allies, but protected teammates are still safe.
    if (attack) return related ? !world.protectedPair(a, b) : world.canAttack(a, b);
    if (related || event.custom) return true;
    if (!event.out.length || (event.by.includes(i) && event.by.includes(j))) return world.allied(a, b);
    return true;
  }

  // Finds people who fit every role, or returns null.
  function castEvent(event, waiting, anchor) {
    const people = Array(event.n).fill(null);
    const roles = [...Array(event.n).keys()];
    const weight = (i) => (t) => (event.out.includes(i) ? 1 / strength(t) : event.by.includes(i) ? strength(t) : 1);
    function fill(k, order) {
      if (k === order.length) return true;
      const i = order[k];
      const options = waiting.filter((t) => !people.includes(t) && fitsAlone(event, i, t)
        && roles.every((j) => !people[j] || fitsTogether(event, i, t, j, people[j])));
      for (const t of weightedOrder(options, weight(i))) {
        people[i] = t;
        if (fill(k + 1, order)) return true;
        people[i] = null;
      }
      return false;
    }
    if (!anchor) return fill(0, roles) ? people : null;
    for (const i of rng.shuffle(roles)) {
      if (!fitsAlone(event, i, anchor)) continue;
      people.fill(null);
      people[i] = anchor;
      if (fill(0, roles.filter((r) => r !== i))) return people;
    }
    return null;
  }

  // Events that follow from the story so far come first. Repeats come last.
  function interest(event, anchor) {
    const { need, lose, pairs, flags } = event.tags || NO_TAGS;
    const thread = need.filter(([, x]) => x !== 'career').length + lose.length
      + pairs.reduce((sum, [, kind]) => sum + ({ '@': 3, '=': 1, '~': 0.5, '#': 0.5 }[kind] || 0), 0)
      + (flags.includes('final') ? 4 : 0) + (event.disaster ? 1.5 : 0) + (event.custom ? 1 : 0);
    const again = anchor && world.of(anchor).seen.has(event.id) ? 0.02 : 1;
    // Allies rarely turn on each other until the field is small.
    const betrayal = pairs.some(([i, kind, j]) => kind === '=' && [[i, j], [j, i]].some(([x, y]) => event.out.includes(x) && event.by.includes(y)));
    const loyalty = betrayal && alive.length > 8 ? 0.15 : 1;
    return ((1 + thread * 2.2) * again * loyalty) / (1 + (used.get(event.id) || 0) * 6);
  }

  function findEvent(options, waiting, anchor) {
    for (const event of weightedOrder(options, (e) => interest(e, anchor))) {
      const people = castEvent(event, waiting, anchor);
      if (people) return { event, people };
    }
    return null;
  }

  // The names of lost allies and rivals are fixed when the event happens.
  function referencesFor(event, people) {
    const refs = {};
    people.forEach((t, i) => {
      const s = world.of(t);
      const gained = (event.tags || NO_TAGS).gain.find(([p, x]) => p === i && WEAPONS.includes(x));
      if (event.text.includes(`{${i + 1} weapon}`)) refs[`${i + 1} weapon`] = gained?.[1] || world.weaponOf(t) || 'weapon';
      if (event.text.includes(`{${i + 1} lost}`) && s.lost) refs[`${i + 1} lost`] = s.lost;
      if (event.text.includes(`{${i + 1} foe}`) && s.foe) refs[`${i + 1} foe`] = s.foe;
    });
    return refs;
  }

  // Changes what everyone has and who they trust, once the round is over.
  function remember(events) {
    const outIds = new Set(events.flatMap((e) => e.out));
    const mourners = [];
    for (const { source, people, out, by } of events) {
      const { gain, lose, pairs, flags } = source.tags || NO_TAGS;
      people.forEach((t) => world.of(t).seen.add(source.id));
      lose.forEach(([i, x]) => world.lose(people[i], x));
      gain.forEach(([i, x]) => world.gain(people[i], x));
      for (const id of out) {
        const victim = people.find((t) => t.id === id);
        const attacker = people.find((t) => by.includes(t.id) && t.id !== id);
        alive.filter((t) => world.allied(t, victim) && !by.includes(t.id)).forEach((t) => mourners.push([t, victim, attacker]));
      }
      if (flags.includes('split')) people.forEach(world.leave);
      for (const [i, kind, j] of pairs) {
        if (kind === '~') world.join(people[i], people[j]);
        if (kind === '>') world.of(people[i]).foe = people[j];
        // Turning on an ally ends the alliance.
        if (kind === '=' && [i, j].some((x) => source.out.includes(x)) && [i, j].some((x) => source.by.includes(x))) {
          [people[i], people[j]].forEach((t) => { if (!out.includes(t.id)) world.leave(t); });
        }
      }
    }
    for (const [t, victim, attacker] of mourners) {
      const s = world.of(t);
      s.lost = victim;
      if (attacker && attacker !== t && !outIds.has(attacker.id)) s.foe = attacker;
    }
    for (const t of alive) if (outIds.has(world.of(t).foe?.id)) world.of(t).foe = null;
  }

  function playRound(kind, day) {
    const disaster = kind === 'disaster' ? rng.pick(arena.disasters.length > 1 ? arena.disasters.filter((x) => x !== lastDisaster) : arena.disasters) : null;
    if (disaster) lastDisaster = disaster;
    const before = alive.length;

    let note = '';
    if (!alliancesOver && rounds.length && before <= minAlive + 3 && !teamMode) {
      if (alive.some((t) => alive.some((u) => world.allied(t, u)))) note = `Only ${before} tributes are left. Every alliance is over.`;
      alliancesOver = true;
      world.endAlliances();
    }

    const inPhase = pool.filter((e) => e.phases.includes(kind) && (!e.disaster || e.disaster === disaster?.id)
      && (!e.tags?.flags.includes('final') || before <= 3));
    const deadly = inPhase.filter((e) => e.out.length);
    const calm = inPhase.filter((e) => !e.out.length);
    let waiting = rng.shuffle(alive);

    let quota = Math.round(before * OUT_RATE[kind] * (PACE[rules.pace] || 1) * (0.6 + rng.next() * 0.8));
    if (kind !== 'night' || quiet >= 1) quota = Math.max(1, quota);
    quota = Math.min(quota, before - minAlive);

    const events = [];
    const use = ({ event, people }) => {
      waiting = waiting.filter((t) => !people.includes(t));
      used.set(event.id, (used.get(event.id) || 0) + 1);
      events.push({
        source: event, text: event.text, people, refs: referencesFor(event, people),
        out: event.out.map((i) => people[i].id), by: event.by.map((i) => people[i].id),
      });
    };
    const fallback = (event) => ({ event, people: castEvent(event, waiting) });

    while (quota > 0 && waiting.length && !finished()) {
      const options = deadly.filter((e) => e.n <= waiting.length && e.out.length <= quota);
      const found = findEvent(options, waiting) || fallback(FALLBACK[rules.tone].out);
      use(found);
      const gone = found.event.out.map((i) => found.people[i]);
      alive = alive.filter((t) => !gone.includes(t));
      quota -= gone.length;
    }
    while (waiting.length) {
      const options = calm.filter((e) => e.n <= waiting.length);
      use(findEvent(options, waiting, waiting[0]) || fallback(FALLBACK[rules.tone].safe));
    }

    remember(events);
    if (kind === 'night') world.passNight(alive, rng);

    const label = roundTitle(kind, day, disaster, rules.tone);
    const shown = rng.shuffle(events).map(({ source, ...e }) => e);
    for (const e of shown) {
      for (const id of e.by) kills[id] += e.out.filter((o) => o !== id).length;
      for (const id of e.out) {
        const tribute = tributes.find((t) => t.id === id);
        exits.push({ tribute, when: label, text: e.text, people: e.people, refs: e.refs });
        fallenToday.push(tribute);
      }
    }
    quiet = alive.length === before ? quiet + 1 : 0;
    const round = {
      kind, day, title: label,
      intro: [disaster ? disaster.intro : INTRO[kind], note].filter(Boolean).join(' '),
      hour: disaster?.hour,
      events: shown,
      fallen: [],
      aliveIds: alive.map((t) => t.id),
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
    ...[...exits].reverse().map((x, i) => ({ ...x, place: alive.length + 1 + i, kills: kills[x.tribute.id] })),
  ];
  return { rounds, winners: alive, standings, tributes, seed, teams, arena };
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
