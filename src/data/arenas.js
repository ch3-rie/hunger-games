/*
  Every arena the books and films describe, plus the ones they only mention.
  Where the source gives a few words, the extra detail here is invented.

  calm / out / tame   events that only happen in this arena (see events.js)
  disasters           what the Gamemakers can send. "hour" marks a clock sector.
  tint                [page, stage] colors used during the day
*/
const d = (id, title, intro, calm, out, tame, extra) => ({ id, title, intro, calm, out, tame, ...extra });

export const ARENAS = [
  {
    id: 'forest', name: 'The forest', games: 74, tint: ['#1c2a20', '#121c15'],
    about: 'Pine woods, a lake, a stream and a field of tall grain.',
    calm: ['{1} climbs a pine and straps in for the day.', '{1} follows the stream down to the lake.', '{1} hides in the tall grain.', '{1} and {2} shelter in a cave by the stream.', '{1} hunts groosling and eats well. | 1+food', '{1} paints {1 themself} to look like the riverbank.'],
    out: ['{1} is stung by tracker jackers.', '{2} drops a tracker jacker nest onto the camp of {1}.', '{1} takes the stacked supplies and sets off a buried mine.', '{2} spears {1} in the clearing. | 2?spear'],
    tame: ['{1} runs from a tracker jacker nest and straight out of the arena.', '{2} catches {1} in a net. {1} is out.'],
    disasters: [
      d('wildfire', 'the wall of fire', 'The Gamemakers light the forest and drive everyone back toward each other.', ['{1} outruns the fire and dives into a pool.', '{1} dodges one fireball after another.'], ['{1} is hit by a fireball.', '{1} is trapped by the flames.'], ['{1} is lifted out of the smoke and out of the games.']),
      d('wolves', 'the wolf mutts', 'Something is howling at the edge of the trees, and the eyes look human.', ['{1} climbs onto the Cornucopia, out of reach.', '{1} pulls {2} up a tree just in time.'], ['{1} is dragged down by the wolf mutts.', '{2} pushes {1} off the Cornucopia and into the pack.'], ['{1} is chased over the boundary by the wolf mutts.']),
      d('drought', 'the drought', 'The streams have dried up overnight. The lake is the only water left.', ['{1} reaches the lake after dark and drinks.', '{1} finds damp mud and digs.'], ['{1} collapses before reaching the lake.', '{2} waits by the lake for {1}.'], ['{1} gives up and asks for a glass of water.']),
    ],
  },
  {
    id: 'clock', name: 'The clock', games: 75, tint: ['#12302e', '#0a201f'], disasterRate: 0.9,
    about: 'A jungle around a saltwater lake, cut into twelve sectors. Each hour brings its own horror.',
    calm: ['{1} uses a spile to draw water from a tree.', '{1} swims to the Cornucopia along one of the spokes.', '{1} works out that the arena is a clock.', '{1} and {2} gather shellfish on the beach. | 1=2 1+food 2+food', '{1} throws a nut at the force field to find the edge.', '{1} weaves a mat out of jungle leaves. | 1!tent 1+tent'],
    out: ['{1} walks into the force field.', '{2} pulls {1} under in the salt water.', 'The Cornucopia island spins, and {1} is thrown against the rocks.', '{2} throws an axe at {1} from the beach. | 2?axe'],
    tame: ['{1} is spun off the island and out of the games.', '{2} splashes {1}, and {1} is out.'],
    disasters: [
      d('lightning', 'the lightning tree', 'Twelve tolls ring out. Lightning begins to strike the tallest tree.', ['{1} counts the strikes from the beach.', '{1} notices the bolts always hit the same tree.'], ['{1} is standing too close when the lightning hits.', '{2} leads {1} under the lightning tree.'], ['{1} gets a static shock and goes home with very tall hair.'], { hour: 0 }),
      d('bloodrain', 'the blood rain', 'The rain is hot and thick, and it is not water.', ['{1} stumbles out of the blood rain, unable to see.', '{1} drags {2} out onto the sand.'], ['{1} chokes in the blood rain.', '{1} runs blind into the force field.'], ['{1} refuses to get wet and leaves.'], { hour: 1 }),
      d('fog', 'the poison fog', 'A white fog slides through the jungle in a perfectly straight line.', ['{1} reaches the water and washes off the poison.', '{1} carries {2} ahead of the fog.'], ['{1} cannot outrun the fog.', ['{1} gets {2} clear of the fog but does not make it out. | 1=2', [0], []]], ['{1} gets lost in the fog and walks out of bounds.'], { hour: 2 }),
      d('monkeys', 'the monkey mutts', 'The trees are full of orange monkeys, and all of them are watching.', ['{1} backs away slowly without meeting their eyes.', '{1} and {2} fight the monkeys back to back.'], ['{1} is attacked by the monkey mutts.', ['{1} jumps between {2} and a monkey mutt. | 1=2', [0], []]], ['A monkey steals the flag from {1}. {1} is out.'], { hour: 3 }),
      d('jabberjays', 'the jabberjays', 'Voices start screaming from the trees. They sound like family.', ['{1} covers {1 their} ears and waits out the hour.', '{1} tells {2} that the voices are not real.'], ['{1} runs after a familiar voice and into a trap.', '{2} finds {1} too distracted to fight.'], ['{1} argues with a bird for an hour and forfeits.'], { hour: 4 }),
      d('beast', 'the beast', 'Something very large is moving in the sixth sector.', ['{1} hears the beast and does not wait to see it.', '{1} stays on the sand until the hour is over.'], ['{1} is taken by the beast.', '{1} goes to look at the tracks and does not return.'], ['{1} meets the beast, says no thank you and leaves.'], { hour: 6 }),
      d('wave', 'the tidal wave', 'A wall of water comes down the hill and through the jungle.', ['{1} holds on to a tree until the wave passes.', '{1} watches the wave from the far beach.'], ['{1} is swept away by the wave.', '{2} takes the only high branch, and {1} is caught by the wave.'], ['{1} surfs the wave out of the arena.'], { hour: 10 }),
      d('insects', 'the clicking insects', 'A clicking sound fills the last sector, like thousands of pincers.', ['{1} stops at the edge of the sector and listens.', '{1} runs from the clicking without looking back.'], ['{1} is swarmed by the insects.', '{2} traps {1} in the sector as the clicking starts.'], ['{1} does not do bugs. {1} is out.'], { hour: 11 }),
    ],
  },
  {
    id: 'meadow', name: 'The poison meadow', games: 50, tint: ['#2c3a1b', '#1b2610'],
    about: 'The most beautiful arena ever built. Almost everything in it is poisonous.',
    calm: ['{1} drinks only rainwater.', '{1} treats a butterfly sting.', '{1} walks away from the mountain and toward the edge.', '{1} dips a dart in poison.', '{1} and {2} share the last clean water from the Cornucopia.', '{1} tests a berry, spits it out and moves on.'],
    out: ['{1} drinks from a sparkling stream.', '{1} leans in to smell a flower.', '{2} hits {1} with a poisoned dart.', '{1} throws an axe at {2} by the cliff. The force field sends it back. | 1?axe 1/2', '{1} eats a perfect-looking apple. | 1!food'],
    tame: ['{1} sneezes at the flowers until the medics step in.', '{2} hands {1} a very sour apple. {1} is out.'],
    disasters: [
      d('volcano', 'the volcano', 'The snowy peak was never a mountain. It erupts without warning.', ['{1} runs for the woods ahead of the ash.', '{1} was already far from the mountain.'], ['{1} is caught on the slopes when it erupts.', '{1} is overcome by the ash.'], ['{1} is covered in ash and goes home for a bath.']),
      d('squirrels', 'the golden squirrels', 'Fluffy golden squirrels pour down from the trees. They eat meat.', ['{1} jumps into the brush and escapes the squirrels.', '{1} beats the squirrels away from {2}.'], ['{1} is swarmed by golden squirrels.', '{2} leaves {1} behind when the squirrels come.'], ['The squirrels carry off everything {1} owns. {1} is out.']),
      d('birds', 'the pink birds', 'A flock of candy-pink birds circles overhead. Their beaks are as thin as skewers.', ['{1} lies flat until the birds pass.', '{1} holds up a pack as a shield for {2}.'], ['{1} is attacked by the pink birds.', '{1} is caught in the open by the birds.'], ['{1} is chased out of the meadow by pink birds.']),
    ],
  },
  {
    id: 'capitol', name: 'The Capitol Arena', games: 10, tint: ['#322b25', '#201b17'],
    about: 'A bombed-out amphitheater with bare stands, rubble and tunnels underneath.',
    calm: ['{1} disappears into the tunnels.', '{1} climbs into the stands for a better view.', '{1} catches a bottle of water dropped by a drone.', '{1} sits on a high beam where nobody can reach.', '{1} and {2} block a tunnel with rubble.', '{1} covers the fallen with a torn flag.'],
    out: ['{2} waits for {1} in the dark of the tunnels.', '{1} falls from the high beams.', '{2} corners {1} against the barred gate.', '{1} drinks from a poisoned water bottle.'],
    tame: ['{1} gets lost in the tunnels and comes out on the street.', '{2} hides behind a pillar and tags {1}.'],
    disasters: [
      d('snakes', 'the snakes', 'A glass tank is lowered into the arena. It is full of bright, rainbow-colored snakes.', ['{1} sings, and the snakes stay calm.', '{1} climbs to the top of the stands.'], ['{1} is bitten by the snakes.', '{2} shuts the tunnel gate with {1} still outside.'], ['{1} sees the snakes and resigns.']),
      d('collapse', 'the collapse', 'An old charge goes off, and part of the stands comes down.', ['{1} rolls clear of the falling stone.', '{1} digs {2} out of the rubble. | 1=2'], ['{1} is caught under the falling stands.', '{1} is trapped in a collapsed tunnel.'], ['{1} is led to safety through a hole in the wall. {1} is out.']),
    ],
  },
  {
    id: 'mirrors', name: 'The mirror arena', games: 49, tint: ['#28343b', '#19232a'],
    about: 'Lakes, cliffs and boulders covered in mirrors. It is hard to tell what is real.',
    calm: ['{1} bumps into a cliff that looked like sky.', '{1} works out how the reflections line up.', '{1} spends an hour hiding from {1 their} own reflection.', '{1} floats on a lake that looks like cloud.', '{1} and {2} mark real paths with mud.'],
    out: ['{1} walks off a cliff that looked like solid ground.', '{2} attacks {1} from behind a reflection.', '{1} is blinded by the glare and falls.', '{1} swings at {2}, but it is only a mirror. {2} is behind {1 them}.'],
    tame: ['{1} loses a staring contest with a mirror.', '{2} points at a reflection and tags {1}.'],
    disasters: [
      d('beetles', 'the silver beetles', 'The mirrored ground starts to move. It is made of silver beetles.', ['{1} dives into the lake until the beetles pass.', '{1} seals a cave with {2} inside.'], ['{1} is smothered by the silver beetles.', '{1} mistakes the swarm for a mirror.'], ['{1} is carried out of the arena by beetles.']),
      d('glare', 'the glare', 'The sun is turned up, and every surface throws it back.', ['{1} ties cloth over {1 their} eyes and waits.', '{1} hides in the deepest cave.'], ['{1} is caught in a focused beam of light.', '{2} turns a mirror toward {1}.'], ['{1} gets a terrible sunburn and withdraws.']),
    ],
  },
  {
    id: 'desert', name: 'The burning desert', games: 69, tint: ['#40290f', '#2a1a09'],
    about: 'Sand, boulders and scruffy bushes. Thirst is worse than the other tributes.',
    calm: ['{1} digs for water under a bush and finds a little.', '{1} wraps {1 their} head against the sun and keeps walking.', '{1} chases a mirage for an hour.', '{1} and {2} share the shade of a single boulder.', '{1} sleeps through the heat under a sheet of canvas.'],
    out: ['{1} runs out of water.', '{1} is bitten by a venomous snake.', '{2} guards the only spring and catches {1} there.', '{1} wanders into the dunes, chasing a mirage.'],
    tame: ['{1} takes a wrong turn at a dune and walks out of the arena.', '{2} beats {1} to the last canteen. {1} calls it quits.'],
    disasters: [
      d('sandstorm', 'the sandstorm', 'The horizon turns brown, and soon nobody can see their own hands.', ['{1} and {2} tie themselves together so neither gets lost.', '{1} shelters behind a boulder.'], ['{1} is buried by the sand.', '{1} walks into a ravine in the storm.'], ['{1} is blown clean over the boundary.']),
      d('sandsnakes', 'the snake pit', 'The sand gives way, and it is full of snakes.', ['{1} jumps onto a boulder and stays there.', '{1} pulls {2} out by the wrist.'], ['{1} falls among the snakes.', '{2} pushes {1} into the pit.'], ['{1} would rather not. {1} is out.']),
    ],
  },
  {
    id: 'dam', name: 'The flooded valley', games: 70, tint: ['#1b3038', '#101f26'],
    about: 'A quiet green valley below a very large dam.',
    calm: ['{1} fishes in the river below the dam. | 1!food 1+food', '{1} sees a crack in the dam and tells nobody.', '{1} builds a raft just in case.', '{1} teaches {2} how to swim. | 1=2', '{1} makes camp on the highest ridge. | 1!tent 1+tent'],
    out: ['{2} attacks {1} at the river crossing.', '{1} falls from the top of the dam.', '{1} is pulled under by the current.'],
    tame: ['{1} goes down the spillway like a water slide and out of the arena.', '{2} sinks the raft {1} is on. {1} is out.'],
    disasters: [
      d('flood', 'the flood', 'An earthquake splits the dam, and the whole valley begins to fill.', ['{1} treads water for hours.', '{1} climbs onto a floating tree.', '{1} holds {2} above the water.'], ['{1} is swept away by the flood.', '{1} cannot swim.', '{2} takes the last dry ledge from {1}.'], ['{1} floats out of the arena on a supply crate.']),
      d('quake', 'the earthquake', 'The ground shakes. The dam holds, for now.', ['{1} runs into the open and lies flat.', '{1} looks up at the dam and starts climbing.'], ['{1} is caught in a rockslide.', '{1} falls into a crack in the ground.'], ['{1} is shaken right over the boundary.']),
    ],
  },
  {
    id: 'city', name: 'The ruined city', games: 73, tint: ['#30302f', '#1f1f1f'],
    about: 'Broken streets and collapsed buildings, seen briefly in the first film.',
    calm: ['{1} finds a cellar full of tins. | 1!food 1+food', '{1} moves across the rooftops without being seen.', '{1} and {2} barricade themselves in a bakery.', '{1} maps the sewers on the back of a menu.', '{1} arms {1 themself} with a brick.'],
    out: ['{2} takes down {1} with a brick.', '{1} steps through a rotten floor on the sixth story.', '{2} shoots {1} from a bell tower. | 2?bow', '{1} sets off a trap in an abandoned shop.'],
    tame: ['{1} gets stuck in an elevator until the games are over.', '{2} locks {1} in a phone booth. {1} is out.'],
    disasters: [
      d('demolition', 'the demolition', 'Charges go off block by block, and the streets close in.', ['{1} runs through falling glass and out the other side.', '{1} leads {2} out through the tunnels.'], ['{1} is caught in a falling building.', '{1} is trapped in the wrong street.'], ['{1} is escorted off the building site.']),
    ],
  },
  {
    id: 'ice', name: 'The frozen waste', tint: ['#213542', '#13222c'],
    about: 'Freezing nights and not a single stick of firewood.',
    calm: ['{1} builds a wall of snow against the wind. | 1!tent 1+tent', '{1} looks for wood and finds none.', '{1} brushes away {1 their} footprints.', '{1} and {2} huddle under one blanket.', '{1} catches a fish through a hole in the ice. | 1!food 1+food'],
    out: ['{1} freezes without a fire. | 1!matches', '{1} falls through the ice.', '{2} tracks {1} through fresh snow.', '{2} takes the blanket from {1}, who does not last the hour.'],
    tame: ['{1} has cold feet, in every sense, and withdraws.', '{2} hits {1} with a perfect snowball. {1} is out.'],
    disasters: [
      d('whiteout', 'the whiteout', 'The wind rises, and the temperature drops by the minute.', ['{1} digs into the snow and waits.', '{1} finds {2} in the storm and shares a shelter. | 1~2'], ['{1} is lost in the whiteout.', '{1} falls asleep in the snow.'], ['{1} follows the wrong light and walks out of the arena.']),
    ],
  },
  {
    id: 'mountain', name: 'The avalanche ridge', tint: ['#2d3440', '#1b212b'],
    about: 'Steep snow slopes and narrow ledges. The Gamemakers can bring it all down.',
    calm: ['{1} crosses a ledge one step at a time.', '{1} finds a cave above the snow line. | 1!tent 1+tent', '{1} whispers so the snow stays put.', '{1} and {2} rope themselves together. | 1=2', '{1} spots smoke in the valley below.'],
    out: ['{2} cuts the rope {1} is climbing.', '{1} slips on the ice near the summit.', '{2} rolls a boulder onto the path of {1}.'],
    tame: ['{1} sleds down the wrong side of the mountain and out of the arena.', '{2} beats {1} to the summit. {1} is out.'],
    disasters: [
      d('avalanche', 'the avalanche', 'A crack echoes across the ridge, and the whole slope starts to move.', ['{1} reaches high ground with seconds to spare.', '{1} digs {2} out of the snow.'], ['{1} is buried by the avalanche.', '{2} takes the last safe ledge, and {1} is left below.'], ['{1} rides the avalanche out of the arena.']),
    ],
  },
  {
    id: 'dark', name: 'The dark arena', tint: ['#221f2b', '#141219'],
    about: 'The lights go out without warning, and giant weasel mutts hunt by smell.',
    calm: ['{1} memorizes the way back to camp.', '{1} counts steps in the dark.', '{1} makes a torch and does not light it yet.', '{1} and {2} hold hands so neither gets lost.', '{1} hears breathing and hopes it is {2}.'],
    out: ['{2} finds {1} by the light of {1 their} own torch.', '{1} walks into a ravine in the dark.', '{2} hears {1} coming and waits.'],
    tame: ['{1} turns on the light to leave, and does.', '{2} says boo. {1} is out.'],
    disasters: [
      d('weasels', 'the weasel mutts', 'The lights cut out. Something long and quick is running along the ground.', ['{1} climbs as high as possible and stays silent.', '{1} throws food one way and runs the other.'], ['{1} is caught by the weasel mutts.', '{2} trips {1} and keeps running.'], ['{1} is tickled out of the arena by a giant weasel.']),
    ],
  },
];

export const arenaById = (id) => ARENAS.find((a) => a.id === id) || ARENAS[0];
export const ordinal = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
