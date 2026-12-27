import { WEAPONS } from './tags.js';

// Remembers what each tribute has, how they are doing, and who they trust.
export function createWorld({ teamMode, loyalTeams, rivalsLeft }) {
  const states = new Map();
  let nextGroup = 1;
  const of = (t) => states.get(t.id);
  const weaponOf = (t) => WEAPONS.find((w) => of(t).has.has(w));

  const world = {
    add: (t, career) => states.set(t.id, { has: new Set(career ? ['career'] : []), group: career ? 'careers' : null, foe: null, lost: null, hunger: 0, seen: new Set() }),
    of,
    weaponOf,
    allied: (a, b) => a !== b && of(a).group !== null && of(a).group === of(b).group,
    has(t, thing) {
      const s = of(t);
      if (thing === 'weapon') return !!weaponOf(t);
      if (thing === 'foe') return !!s.foe;
      if (thing === 'lost') return !!s.lost;
      return s.has.has(thing);
    },
    gain(t, thing) {
      const s = of(t);
      s.has.add(thing);
      if (thing === 'food') { s.hunger = 0; s.has.delete('hungry'); }
    },
    lose(t, thing) {
      const s = of(t);
      if (thing === 'weapon') s.has.delete(weaponOf(t));
      else if (thing === 'foe' || thing === 'lost') s[thing] = null;
      else s.has.delete(thing);
    },
    // People from one team are off limits while the rules protect them.
    protectedPair: (a, b) => a.teamId === b.teamId && (teamMode || (loyalTeams && rivalsLeft())),
    canAttack: (a, b) => !world.allied(a, b) && !world.protectedPair(a, b),
    size: (group, alive) => alive.filter((t) => of(t).group === group).length,
    canJoin(a, b, alive) {
      const [x, y] = [of(a), of(b)];
      if (world.allied(a, b)) return false; // They already are.
      if (x.foe?.id === b.id || y.foe?.id === a.id || x.group === 'careers' || y.group === 'careers') return false;
      return (x.group ? world.size(x.group, alive) : 1) + (y.group ? world.size(y.group, alive) : 1) <= 4;
    },
    join(a, b) {
      const [x, y] = [of(a), of(b)];
      const group = x.group || y.group || nextGroup++;
      const old = y.group && y.group !== group ? y.group : null;
      if (old) states.forEach((s) => { if (s.group === old) s.group = group; });
      x.group = y.group = group;
    },
    leave: (t) => { of(t).group = null; },
    endAlliances: () => states.forEach((s) => { s.group = null; }),
    // A night without food makes a tribute hungry the day after next.
    passNight(alive, rng) {
      for (const t of alive) {
        const s = of(t);
        if (s.has.has('food')) {
          s.hunger = 0;
          if (rng.next() < 0.6) s.has.delete('food');
        } else if (++s.hunger >= 2) s.has.add('hungry');
      }
    },
  };
  return world;
}
