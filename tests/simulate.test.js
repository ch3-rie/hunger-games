import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from '../src/engine/simulate.js';
import { defaultGame, makeTribute, readGame } from '../src/data/defaults.js';
import { BUILT_IN_EVENTS } from '../src/data/events.js';
import { ARENAS } from '../src/data/arenas.js';
import { CASTS } from '../src/data/casts.js';
import { plainText } from '../src/engine/text.js';

const cast = (count, perTeam = 2) => {
  const g = defaultGame();
  g.teams = Array.from({ length: Math.ceil(count / perTeam) }, (_, i) => ({ id: `t${i}`, name: '' }));
  g.tributes = Array.from({ length: count }, (_, i) => makeTribute(`t${Math.floor(i / perTeam)}`, `P${i}`));
  return g;
};

function check(game, result, wanted) {
  const { rounds, winners, standings } = result;
  if (game.rules.winner === 'team') assert.equal(new Set(winners.map((w) => w.teamId)).size, 1);
  else assert.equal(winners.length, wanted);
  assert.equal(standings.length, game.tributes.length);
  assert.equal(new Set(standings.map((s) => s.tribute.id)).size, game.tributes.length);
  let alive = new Set(game.tributes.map((t) => t.id));
  for (const r of rounds) {
    const seen = r.events.flatMap((e) => e.people.map((p) => p.id));
    assert.equal(seen.length, new Set(seen).size, 'nobody appears twice in a round');
    assert.deepEqual(new Set(seen), alive, 'everyone alive appears exactly once');
    r.events.forEach((e) => {
      assert.doesNotMatch(plainText(e.text, e.people), /[{}]|undefined/);
      e.out.forEach((id) => alive.delete(id));
    });
    assert.deepEqual(new Set(r.aliveIds), alive);
  }
  assert.equal(rounds.flatMap((r) => r.fallen).length, game.tributes.length - winners.length);
}

test('every mix of rules finishes with valid rounds', () => {
  for (const arena of ARENAS) for (const tone of ['classic', 'tame']) for (const pace of ['slow', 'normal', 'fast'])
    for (const winner of ['solo', 'team']) for (const n of [2, 3, 7, 24, 60]) for (let s = 0; s < 6; s++) {
      const g = cast(n, n === 7 ? 3 : n === 2 ? 1 : 2);
      Object.assign(g.rules, { arena: arena.id, tone, pace, winner });
      check(g, simulate({ ...g, seed: `${n}-${s}` }), 1);
    }
});

test('several winners are respected', () => {
  for (const winnerCount of [2, 3, 5]) for (let s = 0; s < 30; s++) {
    const g = cast(24); g.rules.winnerCount = winnerCount;
    check(g, simulate({ ...g, seed: s }), winnerCount);
  }
});

test('same seed gives the same game', () => {
  const g = cast(24);
  assert.deepEqual(simulate({ ...g, seed: 'abc' }), simulate({ ...g, seed: 'abc' }));
});

test('a game finishes with every event switched off', () => {
  const g = cast(24); g.disabledEvents = BUILT_IN_EVENTS.map((e) => e.id);
  check(g, simulate({ ...g, seed: 1 }), 1);
});

test('loyal teams never attack each other while rivals remain', () => {
  for (let s = 0; s < 100; s++) {
    const g = cast(24, 4);
    const r = simulate({ ...g, seed: s });
    const alive = new Set(g.tributes);
    for (const round of r.rounds) {
      for (const e of round.events) for (const o of e.out) for (const b of e.by) {
        if (o === b || e.out.includes(b)) continue;
        const [x, y] = [o, b].map((id) => g.tributes.find((t) => t.id === id));
        if (new Set([...alive].map((t) => t.teamId)).size > 1 && round.events.length > 1)
          if (x.teamId === y.teamId) assert.ok([...alive].filter((t) => t.teamId !== x.teamId).length < 6, 'team attack with many rivals left');
      }
      const ids = new Set(round.aliveIds);
      [...alive].forEach((t) => ids.has(t.id) || alive.delete(t));
    }
  }
});

test('favorites win more often than underdogs', () => {
  const wins = { favorite: 0, underdog: 0 };
  for (let s = 0; s < 600; s++) {
    const g = cast(24); g.tributes.forEach((t, i) => { t.score = i % 2 ? 12 : 1; });
    wins[simulate({ ...g, seed: s }).winners[0].score > 6 ? 'favorite' : 'underdog']++;
  }
  assert.ok(wins.favorite > wins.underdog * 1.5, JSON.stringify(wins));
});

test('career events only use districts 1, 2 and 4', () => {
  const careerTexts = new Map(BUILT_IN_EVENTS.filter((e) => e.careers).map((e) => [e.text, e.careers]));
  let seen = 0;
  for (let s = 0; s < 80; s++) {
    const g = cast(24);
    for (const r of simulate({ ...g, seed: s }).rounds) for (const e of r.events) for (const i of careerTexts.get(e.text) || []) {
      seen++;
      assert.ok(['t0', 't1', 't3'].includes(e.people[i].teamId));
    }
  }
  assert.ok(seen > 20);
});

test('random arena is decided by the replay code, and every real cast plays', () => {
  const g = cast(24); g.rules.arena = 'random';
  assert.ok(new Set(Array.from({ length: 80 }, (_, s) => simulate({ ...g, seed: s }).arena.id)).size === ARENAS.length);
  for (const c of CASTS) {
    const loaded = { ...defaultGame(), ...c.load() };
    assert.equal(loaded.tributes.length, c.size);
    check(loaded, simulate({ ...loaded, seed: 5 }), 1);
  }
});

test('older saved casts still open', () => {
  const g = readGame({ teams: [{ id: 'a' }], tributes: [{ teamId: 'a', name: 'X', odds: 'favorite' }], rules: { arena: 'island' } });
  assert.equal(g.rules.arena, 'clock');
  assert.equal(g.tributes[0].score, 10);
});

test('event ids are unique and saved casts load again', () => {
  assert.equal(new Set(BUILT_IN_EVENTS.map((e) => e.id)).size, BUILT_IN_EVENTS.length);
  const g = defaultGame();
  assert.deepEqual(readGame(JSON.parse(JSON.stringify(g))), g);
  assert.equal(readGame({ nope: 1 }), null);
});
