import { playersIn } from '../engine/text.js';
import { readTags } from '../engine/tags.js';
import { ARENAS } from './arenas.js';

/*
  To add an event, add a line to one of the lists below.
    {1}, {2}...                     names
    {1 their} {1 them} {1 they}     pronouns
    {1 weapon} {1 lost} {1 foe}     from the story so far
  Tags after "|" keep the story consistent. src/engine/tags.js lists them.

  In the "out" lists, player 1 is always out and player 2 always gets the
  credit. For anything else, use an array: [text, outPlayers, creditPlayers].
  Players in arrays count from 0.
*/
const calm = {
  start: [
    '{1} grabs a backpack at the edge of the Cornucopia and runs. | 1+pack',
    '{1} runs straight for cover without looking back.',
    '{1} takes a bow and a sheath of arrows from the Cornucopia. | 1+bow',
    '{1} pulls a spear out of the pile and backs away with it. | 1+spear',
    '{1} takes a trident and dares anyone to come closer. | 1+trident',
    '{1} picks up a small knife on the way out. | 1+knife',
    '{1} drags an axe clear of the fighting. | 1+axe',
    '{1} grabs a tin of crackers and nothing else. | 1+food',
    '{1} finds a first aid kit under a crate. | 1+medicine',
    '{1} trips off the plate, twists an ankle and limps away. | 1+hurt',
    '{1} fills {1 their} pockets with matches. | 1+matches',
    '{1} leaves with a coil of rope over one shoulder. | 1+rope',
    '{1} leaves with a coil of wire and a plan. | 1+wire',
    '{1} snatches a sheet of plastic that will do as a shelter. | 1+tent',
    '{1} hides behind the crates until it goes quiet.',
    '{1} and {2} fight over a bag. {1} keeps it, and {2} will not forget. | 1/2 1+pack 2>1',
    '{1} steals a tent from right behind {2}. | 1/2 1+tent 2>1',
    '{2} grabs a knife and cuts {1} across the arm. {1} gets away. | 1/2 2+knife 1+hurt 1>2',
    '{1} pulls {2} out of the bloodbath, and they escape together. | 1~2',
    '{1} and {2} run the same way and decide to stay together. | 1~2',
    '{1} finds {2}, {1 their} partner from home, and they leave side by side. | 1#2 1~2',
    '{1}, {2} and {3} form the Career pack and hold the Cornucopia. | 1?career 2?career 3?career 1+food',
    '{1} and {2} take first pick of the weapons: a sword for {1}, a spear for {2}. | 1?career 2?career 1+sword 2+spear',
  ],
  day: [
    // Food
    '{1} looks for food and finds berries that are safe to eat. | 1!food 1+food',
    '{1} sets a snare and catches dinner. | 1!food 1+food',
    '{1} hunts with {1 their} bow and brings down a bird. | 1?bow 1+food',
    '{1} spears a fish on the third try. | 1?spear 1+food', '{1} spends the morning fishing with {1 their} trident. | 1?trident 1+food',
    '{1} has not eaten in days and digs up roots to chew on. | 1?hungry 1+food',
    '{1} is too hungry to go far and rests. | 1?hungry',
    'A silver parachute reaches {1}, who has not eaten in days. Inside is bread from home. | 1?hungry 1+food',
    '{1} shares {1 their} food with {2}, who is starving. | 1=2 1?food 2?hungry 2+food',
    '{1} and {2} hunt together and share the meal. | 1=2 1+food 2+food',
    '{1} opens {1 their} backpack and finds dried fruit at the bottom. | 1?pack 1!food 1+food',
    '{1} opens {1 their} backpack and finds a small bottle of iodine and some bandages. | 1?pack 1!medicine 1+medicine',
    // Weapons
    '{1} has nothing to fight with, so {1 they} sharpens a branch into a spear. | 1!weapon 1+spear',
    '{1} finds a knife that someone dropped while running. | 1!weapon 1+knife',
    '{1} sharpens {1 their} {1 weapon} and waits. | 1?weapon', '{1} practices with {1 their} {1 weapon} until {1 their} arms ache. | 1?weapon',
    '{1} strings {1 their} wire across the path as an alarm. | 1?wire', '{1} ties {1 their} rope between two rocks to trip anyone who follows. | 1?rope',
    // Injuries
    '{1} falls badly and gashes {1 their} leg. | 1!hurt 1+hurt',
    '{1} cleans and bandages {1 their} wound. It looks better already. | 1?hurt 1-medicine 1-hurt',
    'A silver parachute reaches {1}. The medicine inside goes straight onto {1 their} wound. | 1?hurt 1-hurt',
    '{1} is limping and covers little ground. | 1?hurt', '{1} finds leaves that draw out the infection, and {1 their} wound starts to close. | 1?hurt 1-hurt',
    '{1} looks after {2}, whose wound is getting worse. | 1=2 2?hurt', '{1} uses the last of the medicine on {2}. By evening {2} can walk again. | 1=2 1-medicine 2?hurt 2-hurt',
    // Allies
    '{1} asks {2} for an alliance, and {2} accepts. | 1~2',
    '{1} finds {2} hurt and helps instead of attacking. They are allies now. | 1~2 2?hurt 2-hurt',
    '{1} has a weapon and {2} has food. They agree to share. | 1~2 1?weapon 2?food 1+food',
    '{1} tracks down {2}, {1 their} partner from home, and they join up. | 1#2 1~2',
    '{1} and {2} plan how to get past the others. | 1=2', '{1} teaches {2} how to hold a {1 weapon}. | 1=2 1?weapon', '{1}, {2} and {3} move camp together. | 1=2 1=3',
    '{1} and {2} argue over which way to go, then make up. | 1=2', '{1} and {2} decide it is safer to split up while they are still friends. | 1=2 split',
    '{1}, {2} and {3} hunt as a Career pack and find nobody. | 1?career 2?career 3?career 1=2 1=3', '{1} and {2} argue about who leads the Careers. | 1?career 2?career 1=2',
    // Loss
    '{1} cannot stop thinking about {1 lost}. | 1?lost', '{1} covers the place where {1 lost} fell with flowers. | 1?lost 1-lost classic',
    '{1} takes {1 lost}’s place on watch and keeps going. | 1?lost 1-lost', '{1} whistles the tune {1 lost} liked, and the mockingjays carry it on. | 1?lost 1-lost',
    '{1} promises to win this for {1 lost}. | 1?lost 1-lost',
    // Rivals
    '{1} steals food from {2} and leaves a thank-you note. | 1/2 2-food 1+food 2>1',
    '{1} raids the camp of {2} and takes the medicine. | 1/2 2-medicine 1+medicine 2>1',
    '{1} spies on {2} from a distance.  | 1/2', '{1} chases {2}, but {2} is faster. | 1/2 1?weapon 2>1',
    '{1} and {2} fight. {2} gets away with a deep cut. | 1/2 1?weapon 2!hurt 2+hurt 2>1',
    '{1} looks for {1 foe} all day and finds only footprints. | 1?foe', '{1} has not forgotten what {1 foe} did. | 1?foe',
    '{1} catches up with {2} at last. They fight, and {2} escapes bleeding. | 1@2 2!hurt 2+hurt 2>1', '{1} finds the camp of {2} and takes the food as payback. | 1@2 2-food 1+food 1-foe',
    '{1} has {2} cornered, then lets {2 them} go. They are even now. | 1@2 1-foe',
    '{1} finds the camp of {2} and burns the tent. | 1/2 1?matches 2-tent 2>1',
    // Quiet moments
    '{1} makes a shelter out of branches. | 1!tent 1+tent', '{1} looks straight at a hidden camera and bows.', '{1} hears a cannon and changes direction. | classic',
    '{1} sees smoke in the distance and stays away.', '{1} moves camp for safety.', '{1} recognizes nightlock berries and leaves them alone.',
    '{1} watches a hovercraft lift someone away. | classic', '{1} finds a stash of rope and wire. | 1+rope 1+wire',
  ],
  night: [
    '{1} sleeps out of sight.', '{1} crawls into {1 their} shelter and sleeps through the night. | 1?tent', '{1} has no shelter and shivers until morning. | 1!tent',
    '{1} and {2} take turns keeping watch. | 1=2', '{1}, {2} and {3} share one tent. | 1=2 1=3 1?tent', '{1} and {2} tell each other about home. | 1=2',
    '{1} and {2} plan tomorrow in whispers. | 1=2', '{1} sits up with {2}, who is feverish from a wound. | 1=2 2?hurt', '{1} and {2} huddle together for warmth. | 1=2',
    '{1} lights a small fire and puts it out right away. | 1?matches', '{1} eats a cold dinner in the dark. | 1?food', '{1} goes to sleep hungry again. | 1?hungry',
    '{1} lies awake because {1 their} wound burns. | 1?hurt', '{1} cleans {1 their} wound by moonlight and sleeps better for it. | 1?hurt 1-medicine 1-hurt',
    'A silver parachute brings {1} hot broth. It is the first meal in days. | 1?hungry 1+food', 'A silver parachute brings {1} medicine, and the fever breaks before dawn. | 1?hurt 1-hurt',
    '{1} looks up at the sky and sees the face of {1 lost}. | 1?lost 1-lost classic', '{1} says goodnight to {1 lost}, out of habit. | 1?lost',
    '{1} dreams about getting even with {1 foe}. | 1?foe', '{1} creeps up to the camp of {2} but loses {1 their} nerve. | 1@2',
    '{1} takes food from the camp of {2} while {2 they} sleeps. | 1/2 2-food 1+food 2>1', '{1} sleeps with {1 their} {1 weapon} in one hand. | 1?weapon',
    '{1} cannot sleep and counts the hours.', '{1} thinks about home.', '{1} hums an old song to stay awake.', '{1} hears footsteps and holds {1 their} breath.',
    '{1} holds on to {1 their} district token.', '{1} meets {2} in the dark. Neither wants to fight, so they share the night watch. | 1~2',
    '{1} knows it is almost over and does not sleep at all. | final',
  ],
  feast: [
    '{1} grabs the backpack with {1 their} district number and disappears. | 1+pack', '{1} decides the feast is a trap and stays away.',
    '{1} finds medicine in {1 their} pack and treats {1 their} wound at last. | 1?hurt 1-hurt', '{1} comes away with enough food for days. | 1+food',
    '{1} fetches medicine for {2} and makes it back in time. | 1=2 2?hurt 2-hurt', '{1} keeps watch while {2} runs for both of their bags. | 1=2 1+food 2+food',
    '{1} hides inside the Cornucopia and is first to the table. | 1+food', '{1} watches from cover and learns who is left.',
    '{1} takes the bag meant for {2}. | 1/2 1+food 2>1', '{1} finds a sword laid out on the table. | 1!weapon 1+sword', '{1} waits for {1 foe} to appear, but nobody comes. | 1?foe',
    '{1} is too hurt to run for the table and has to watch. | 1?hurt',
  ],
  disaster: [
    '{1} gets clear in time.', '{1} grabs {2} and runs. | 1=2', '{1} was nowhere near it.', '{1} drops {1 their} food while running. | 1-food', '{1} loses {1 their} shelter but gets away. | 1-tent',
    '{1} drops {1 their} {1 weapon} and has no time to go back. | 1-weapon', '{1} gets out, but not unhurt. | 1!hurt 1+hurt', '{1} keeps running until {1 their} legs give out.',
    '{1} sees {1 foe} running the other way. This is not the moment. | 1?foe', '{1} limps to safety with seconds to spare. | 1?hurt', '{1} keeps {1 their} distance and waits for it to end.',
    '{1} and {2} end up in the same hiding place and call it an alliance. | 1~2',
  ],
};

const out = {
  classic: {
    start: [
      '{2} reaches the weapons first and takes down {1} with a sword. | 2+sword', '{1} steps off the plate before the gong and sets off the mines.', '{2} catches {1} with a thrown knife. | 2+knife',
      '{2} knocks {1} down in the bloodbath. {1} does not get up.', '{2} finds a bow, turns and hits {1} with the first arrow. | 2+bow', '{1} drops {1 their} district token on the mines before the gong.',
      '{2} pulls an axe from the pile and cuts {1} down. | 2+axe', '{2} runs a spear through {1} and keeps {1 their} backpack. | 2+spear 2+pack',
      ['{2} and {3} corner {1} by the Cornucopia. | 2?career 3?career', [0], [1, 2]], ['{1} and {2} go for the same axe. {3} gets there first. | 1/2 3+axe', [0, 1], [2]],
      ['{1} and {2} fight for a sword and both fall. | 1/2', [0, 1], [0, 1]], '{2}, a Career, cuts down {1} at the mouth of the Cornucopia. | 2?career 2+sword',
    ],
    day: [
      // By weapon
      '{2} hits {1} with an arrow from cover. | 2?bow', '{2} throws {2 their} spear, and {1} does not move in time. | 2?spear', '{2} wins a close fight with {1} using only a knife. | 2?knife',
      '{2} wins a sword fight against {1}. | 2?sword', '{2} ends a long chase by throwing {2 their} axe at {1}. | 2?axe', '{2} traps {1} under a net and uses {2 their} trident. | 2?trident',
      '{2} tracks {1} for hours and strikes with {2 their} {2 weapon}. | 2?weapon', '{2} has no weapon, so {2 they} pushes {1} off a ledge. | 2!weapon', '{2} runs live wire across the path, and {1} walks into it. | 2-wire',
      '{1} falls into a pit trap set by {2}.', '{2} takes down {1} and keeps {1 their} food. | 1?food 2+food',
      // Weakness
      '{1} dies from {1 their} infected wound. | 1?hurt', '{1} is too hurt to run when {2} finds {1 them}. | 1?hurt', '{1} is starving and eats nightlock, thinking it is safe. | 1?hungry', '{1} mistakes nightlock for a safe berry. | 1!food',
      '{1} collapses from hunger and does not get up. | 1?hungry', '{1} is caught by a pack of mutts.',
      // Payback
      '{2} finally finds {1} and settles the score. | 2@1', '{2} has been hunting {1} since they last met. This time {1} does not get away. | 2@1 2?weapon',
      '{2} takes revenge on {1} for {2 lost}. | 2@1 2?lost 2-lost', ['{1} goes after {2} for revenge, but {2} is ready. | 1@2', [0], [1]],
      ['{1} attacks {2}, but {2} is ready for it.', [0], [1]],
      // Allies
      '{2} betrays {1} over the last of the food. | 1=2 2+food', '{2} wakes first, looks at {1} and decides the alliance is over. | 1=2', ['{1} saves {2} from {3} but does not survive the fight. | 1=2 2/3', [0], [2]],
      ['{2} and {3} ambush {1}.', [0], [1, 2]], ['{3} brings a rockfall down on {1} and {2}, who were traveling together. | 1=2', [0, 1], [2]],
      ['{1} and {2} fight to the end, and neither walks away. | 1/2', [0, 1], [0, 1]], ['{1} and {2} have been circling each other for days. Neither survives the fight. | 1@2', [0, 1], [0, 1]],
      ['The Careers {2} and {3} hunt down {1}. | 2?career 3?career 2=3', [0], [1, 2]], ['{2} breaks up the Career pack by turning on {1}. | 1?career 2?career 1=2', [0], [1]],
      // The end
      '{2} and {1} meet at the Cornucopia, where it all began. {1} falls. | final', '{1} and {2} both know this is the last fight. {2} is quicker. | final', '{1} trips in the final chase, and {2} does not hesitate. | final 2?weapon',
    ],
    night: [
      '{2} follows the light of a campfire and finds {1}. | 1?matches', '{1} has no shelter and does not survive the cold night. | 1!tent', '{1} falls asleep on watch, and {2} takes the chance.',
      '{1} is bitten by a snake in {1 their} sleeping bag. | 1?pack', '{1} walks off a ledge in the dark.', '{2} mistakes {1} for a mutt and shoots. | 2?bow', '{1} loses the fight against {1 their} fever before dawn. | 1?hurt',
      '{2} has waited for this. {1} never hears {2 them} coming. | 2@1', '{2} waits until {1} is asleep, then ends their alliance. | 1=2',
      ['{2} and {3} raid the camp of {1}.', [0], [1, 2]], ['{3} sneaks up on {1} and {2} while they sleep. | 1=2', [0, 1], [2]], ['The Careers {2} and {3} find the fire {1} left burning. | 1?matches 2?career 3?career 2=3', [0], [1, 2]],
      '{2} finds the last camp in the arena and wakes {1} for one final fight. | final',
    ],
    feast: [
      '{2} waits beside the table and strikes when {1} reaches for a bag.', '{1} comes for medicine, too hurt to fight, and {2} is waiting. | 1?hurt', '{1} is starving and runs for the food. {2} gets there first. | 1?hungry',
      '{2} pins {1} to the ground and wins the fight.', '{2} shoots {1} from cover. | 2?bow', '{2} came to the feast for only one reason: {1}. | 2@1', '{2} sees {1}, remembers {2 lost} and charges. | 2@1 2?lost 2-lost',
      ['{1} and {2} fight over the same pack, and {3} takes them both down. | 1/2', [0, 1], [2]], ['{2} and {3} trap {1} against the Cornucopia.', [0], [1, 2]],
      ['{1} and {2} reach the table together, and neither leaves. | 1/2', [0, 1], [0, 1]],
    ],
  },
  tame: {
    start: [
      '{1} leaves the plate early and is disqualified.', '{2} takes the flag from {1}. {1} is out.', '{2} tags {1} before {1 they} can reach the supplies.',
      '{1} trips, waves to the crowd and goes home.', ['{3} tags {1} and {2} at once.', [0, 1], [2]], ['{1} and {2} bump heads and both have to sit out.', [0, 1], []],
    ],
    day: [
      '{2} covers {1} in paint. {1} is out.', '{1} gets a stomach ache from sour berries and goes home. | 1!food', '{2} beats {1} at rock paper scissors. A deal is a deal.', '{1} walks into a net set by {2}.',
      '{1} is chased out of the arena by geese.', '{2} wins a staring contest against {1}, who has to leave.', '{1} misses the comfort of {1 their} own bed and quits.', '{2} steals the flag {1} was guarding.',
      '{1} has not had a proper meal in days and leaves for a sandwich. | 1?hungry', '{1} lets the medics look at {1 their} leg, and they send {1 them} home. | 1?hurt', '{2} gets even with {1} by tipping {1 them} into the mud. {1} is out. | 2@1',
      '{2} tags {1} out for the sake of {2 lost}. | 2@1 2?lost 2-lost', '{2} trades {1 their} alliance for a chocolate bar. {1} is out. | 1=2 2+food', ['{2} and {3} surround {1} with water balloons.', [0], [1, 2]],
      ['{3} tricks {1} and {2} into walking out of bounds.', [0, 1], [2]], ['{1} and {2} tag each other at the same moment. | 1/2', [0, 1], [0, 1]], '{2} beats {1} in a race to the Cornucopia, the last one of the Games. | final',
    ],
    night: [
      '{1} is scared off by an owl.', '{2} finds {1} asleep and quietly takes {1 their} flag.', '{1} sleepwalks out of the arena.', '{1} calls for a ride home.', '{1} has no shelter, gets rained on and goes home. | 1!tent',
      '{2} wins a game of flashlight tag against {1}.', ['{3} zips {1} and {2} into their tent. | 1=2', [0, 1], [2]],
    ],
    feast: [
      '{1} eats too much cake and has to lie down for good.', '{2} hits {1} with a pie. {1} is out.', '{2} takes the last chair, and {1} is out.', '{1} falls asleep in the soup.', '{2} saved a pie for {1} and does not miss. | 2@1',
      ['{3} wins a food fight against {1} and {2}.', [0, 1], [2]],
    ],
  },
};

function build(entry, phases, { deadly, arena, tone, disaster }) {
  const isList = Array.isArray(entry);
  const { text, tags } = readTags(isList ? entry[0] : entry);
  const n = playersIn(text);
  const only = tone || (tags.flags.includes('classic') && 'classic');
  return {
    id: text, text, n, phases, tags,
    out: isList ? entry[1] : deadly ? [0] : [],
    by: isList ? entry[2] : deadly && n > 1 ? [1] : [],
    ...(arena && { arena }), ...(only && { tone: only }), ...(disaster && { disaster }),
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
