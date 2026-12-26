import { playersIn } from '../engine/text.js';
import { ARENAS } from './arenas.js';

/*
  To add an event, add a line to one of the lists below.
    {1}, {2}...                     names
    {1 their} {1 them} {1 they}     pronouns
  In the "out" lists, player 1 is always out and player 2 always gets the
  credit. For anything else, use an array:
  [text, outPlayers, creditPlayers, careerPlayers]. Players count from 0.
  Career players always come from Districts 1, 2 or 4.
*/
const calm = {
  start: [
    '{1} grabs a backpack at the edge of the Cornucopia and runs.', '{1} runs straight for cover without looking back.', '{1} takes a bow and a sheath of arrows from the Cornucopia.',
    '{1} grabs a tin of crackers and nothing else.', '{1} finds a first aid kit under a crate.', '{1} trips off the plate but gets away.',
    '{1} and {2} fight over a bag. {1} keeps it and {2} gets away with a coil of wire.', '{1} pulls {2} out of the bloodbath and they escape together.',
    '{1} hides behind the crates until it goes quiet.', '{1} steals a tent from right behind {2}.', '{1} takes a trident and dares anyone to come closer.',
    '{1} fills {1 their} pockets with matches.', '{1} leaves with two left boots.', '{1} snatches a sheet of plastic and keeps going.',
    ['{1}, {2} and {3} form the Career pack and hold the Cornucopia.', [], [], [0, 1, 2]], ['{1} and {2} take first pick of the weapons.', [], [], [0, 1]],
  ],
  day: [
    '{1} looks for food and finds berries that are safe to eat.', '{1} sets a snare and catches dinner.', '{1} sharpens a stick into a spear.',
    'A silver parachute brings {1} clean water.', 'A silver parachute brings {1} bread from {1 their} home district.', 'A silver parachute brings {1} a spoon. {1} has questions.',
    'A sponsor sends {1} burn medicine.', '{1} spies on {2} from a distance.', '{1} and {2} agree to a truce until sunset.', '{1} steals food from {2} and leaves a thank-you note.',
    '{1}, {2} and {3} raid an empty camp.', '{1} practices with a slingshot and hits nothing.', '{1} patches up {2} after a bad fall.',
    '{1} sprains {1 their} ankle but keeps moving.', '{1} whistles, and the mockingjays carry it on.', '{1} looks straight at a hidden camera and bows.',
    '{1} and {2} hunt together and share the meal.', '{1} hears a cannon and changes direction.', '{1} sees smoke in the distance and stays away.',
    '{1} chases {2}, but {2} is faster.', '{1} moves camp for the third time today.', '{1}, {2}, {3} and {4} meet at the water, and everyone slowly backs away.',
    '{1} recognizes nightlock berries and leaves them alone.', '{1} asks {2} for an alliance, and {2} accepts.', '{1} finds a hidden stash of rope and wire.', '{1} watches a hovercraft lift someone away.',
    ['{1}, {2} and {3} hunt as a Career pack and find nobody.', [], [], [0, 1, 2]], ['{1} and {2} argue about who leads the Careers.', [], [], [0, 1]],
    'Reptile mutts get into the supplies {1} was guarding.',
  ],
  night: [
    '{1} sleeps out of sight.', '{1} and {2} take turns keeping watch.', '{1} cannot sleep and counts the hours.', '{1} lights a small fire and puts it out right away.',
    '{1} thinks about home.', '{1}, {2} and {3} tell stories about their districts.', '{1} cries quietly, then gets back to work.',
    '{1} hums an old song to stay awake.', '{1} sneaks past the camp of {2}.', '{1} eats cold rations in the dark.', '{1} and {2} huddle together for warmth.',
    '{1} hears footsteps and holds {1 their} breath.', 'A silver parachute brings {1} hot broth.', '{1} snores loudly and somehow survives.',
    '{1} looks up as the anthem plays.', '{1} and {2} plan tomorrow in whispers.', '{1} goes to sleep hungry.', '{1}, {2}, {3} and {4} share one tent.',
    '{1} holds on to {1 their} district token.',
  ],
  feast: [
    '{1} grabs the backpack with {1 their} district number and disappears.', '{1} decides the feast is a trap and stays away.', '{1} takes medicine back to camp.', '{1} distracts {2} and escapes with the food.',
    '{1} and {2} work together and leave with two full bags.', '{1} hides inside the Cornucopia and is first to the table.', '{1} watches from cover and learns who is left.',
    '{1} takes the bag meant for {2}.', '{1} finds armor in {1 their} pack.',
  ],
  disaster: [
    '{1} gets clear in time.', '{1} grabs {2} and runs.', '{1} was nowhere near it.', '{1} loses most of {1 their} supplies but gets away.',
    '{1} and {2} call a truce until it is over.', '{1} keeps running until {1 their} legs give out.', '{1} watches it on the horizon and packs up.',
  ],
};

const out = {
  classic: {
    start: [
      '{2} reaches the weapons first and takes down {1}.', '{1} steps off the plate before the gong and sets off the mines.', '{2} catches {1} with a thrown knife.',
      '{2} knocks {1} down in the bloodbath. {1} does not get up.', '{1} is struck by an arrow from {2}.', '{1} drops {1 their} district token on the mines before the gong.',
      ['{2} and {3} corner {1} by the Cornucopia.', [0], [1, 2]], ['{1} and {2} go for the same axe. {3} gets there first.', [0, 1], [2]],
      ['{1} and {2} fight for a sword and both fall.', [0, 1], [0, 1]], ['{2}, a Career, cuts down {1} at the mouth of the Cornucopia.', [0], [1], [1]],
    ],
    day: [
      '{2} tracks {1} for hours and strikes.', '{1} mistakes nightlock for a safe berry.', '{1} falls into a pit trap set by {2}.', '{2} wins a sword fight against {1}.',
      '{1} is caught by a pack of mutts.', '{2} betrays {1} over the last of the food.', '{2} runs live wire across the path, and {1} walks into it.',
      '{1} dies from an infected wound.', '{2} hits {1} with an arrow from cover.', '{2} throws a spear, and {1} does not move in time.',
      ['{2} and {3} ambush {1}.', [0], [1, 2]], ['{3} brings a rockfall down on {1} and {2}.', [0, 1], [2]], ['{1} attacks {2}, but {2} is ready for it.', [0], [1]],
      ['{1} and {2} fight to the end, and neither walks away.', [0, 1], [0, 1]], ['{4} wires a trap that catches {1}, {2} and {3}.', [0, 1, 2], [3]],
      ['{1} saves {2} from {3} but does not survive the fight.', [0], [2]], ['The Careers {2} and {3} hunt down {1}.', [0], [1, 2], [1, 2]],
      ['{2} breaks up the Career pack by turning on {1}.', [0], [1], [0, 1]],
    ],
    night: [
      '{2} follows the light of a campfire and finds {1}.', '{1} does not survive the cold night.', '{1} falls asleep on watch, and {2} takes the chance.',
      '{1} is bitten by a snake in {1 their} sleeping bag.', '{1} walks off a ledge in the dark.', '{2} mistakes {1} for a mutt and shoots.',
      ['{2} and {3} raid the camp of {1}.', [0], [1, 2]], ['{3} sneaks up on {1} and {2} while they sleep.', [0, 1], [2]], ['The Careers {2} and {3} find the fire {1} left burning.', [0], [1, 2], [1, 2]],
    ],
    feast: [
      '{2} waits beside the table and strikes when {1} reaches for a bag.', '{1} never makes it to the table. {2} was waiting.', '{2} pins {1} to the ground and wins the fight.',
      '{2} shoots {1} from cover.', ['{1} and {2} fight over the same pack, and {3} takes them both down.', [0, 1], [2]],
      ['{2} and {3} trap {1} against the Cornucopia.', [0], [1, 2]], ['{1} and {2} reach the table together, and neither leaves.', [0, 1], [0, 1]],
    ],
  },
  tame: {
    start: [
      '{1} leaves the plate early and is disqualified.', '{2} takes the flag from {1}. {1} is out.', '{2} tags {1} before {1 they} can reach the supplies.',
      '{1} trips, waves to the crowd and goes home.', ['{3} tags {1} and {2} at once.', [0, 1], [2]], ['{1} and {2} bump heads and both have to sit out.', [0, 1], []],
    ],
    day: [
      '{2} covers {1} in paint. {1} is out.', '{1} gets a stomach ache from sour berries and goes home.', '{2} beats {1} at rock paper scissors. A deal is a deal.',
      '{1} walks into a net set by {2}.', '{1} is chased out of the arena by geese.', '{2} wins a staring contest against {1}, who has to leave.',
      '{1} misses the comfort of {1 their} own bed and quits.', '{2} steals the flag {1} was guarding.', ['{2} and {3} surround {1} with water balloons.', [0], [1, 2]],
      ['{3} tricks {1} and {2} into walking out of bounds.', [0, 1], [2]], ['{1} and {2} tag each other at the same moment.', [0, 1], [0, 1]],
    ],
    night: [
      '{1} is scared off by an owl.', '{2} finds {1} asleep and quietly takes {1 their} flag.', '{1} sleepwalks out of the arena.', '{1} calls for a ride home.',
      '{2} wins a game of flashlight tag against {1}.', ['{3} zips {1} and {2} into their tent.', [0, 1], [2]],
    ],
    feast: [
      '{1} eats too much cake and has to lie down for good.', '{2} hits {1} with a pie. {1} is out.', '{2} takes the last chair, and {1} is out.',
      '{1} falls asleep in the soup.', ['{3} wins a food fight against {1} and {2}.', [0, 1], [2]],
    ],
  },
};

function build(entry, phases, extra) {
  const isList = Array.isArray(entry);
  const text = isList ? entry[0] : entry;
  const n = playersIn(text);
  const deadly = extra.deadly;
  const { arena, tone, disaster } = extra;
  return {
    id: text, text, n, phases,
    out: isList ? entry[1] : deadly ? [0] : [],
    by: isList ? entry[2] : deadly && n > 1 ? [1] : [],
    ...(isList && entry[3] && { careers: entry[3] }),
    ...(arena && { arena }), ...(tone && { tone }), ...(disaster && { disaster }),
  };
}

const list = [];
for (const [phase, lines] of Object.entries(calm)) lines.forEach((l) => list.push(build(l, [phase], {})));
for (const [tone, phases] of Object.entries(out))
  for (const [phase, lines] of Object.entries(phases)) lines.forEach((l) => list.push(build(l, [phase], { tone, deadly: true })));
for (const a of ARENAS) {
  a.calm.forEach((l) => list.push(build(l, ['day'], { arena: a.id })));
  a.out.forEach((l) => list.push(build(l, ['day'], { arena: a.id, tone: 'classic', deadly: true })));
  a.tame.forEach((l) => list.push(build(l, ['day'], { arena: a.id, tone: 'tame', deadly: true })));
  for (const x of a.disasters) {
    const only = { arena: a.id, disaster: x.id };
    x.calm.forEach((l) => list.push(build(l, ['disaster'], only)));
    x.out.forEach((l) => list.push(build(l, ['disaster'], { ...only, tone: 'classic', deadly: true })));
    x.tame.forEach((l) => list.push(build(l, ['disaster'], { ...only, tone: 'tame', deadly: true })));
  }
}
export const BUILT_IN_EVENTS = list;

// Used when no other event fits, so a game can always finish.
const all = ['start', 'day', 'night', 'feast', 'disaster'];
export const FALLBACK = {
  classic: { out: build('{1} is caught as the arena closes in.', all, { deadly: true }), safe: build('{1} stays out of sight.', all, {}) },
  tame: { out: build('{1} steps out of bounds and is out.', all, { deadly: true }), safe: build('{1} stays out of sight.', all, {}) },
};
