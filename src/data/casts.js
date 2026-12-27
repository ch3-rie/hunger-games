import { newId } from './ids.js';

/*
  Tribute lists from the books and films. Each line is one district:
  boys, then girls. A "-" is a tribute the story never names.
  "Name:9" is what that character usually scores in training. The score drawn
  for each game lands within a point of it. Everyone else gets a random one.
*/
const lists = {
  74: `Marvel:9 | Glimmer:9
Cato:10 | Clove:10
- | -
- | -
- | Foxface:5
Jason | -
- | -
- | -
- | -
- | -
Thresh:10 | Rue:7
Peeta Mellark:8 | Katniss Everdeen:11`,
  75: `Gloss:9 | Cashmere:9
Brutus:9 | Enobaria:9
Beetee Latier | Wiress
Finnick Odair:9 | Mags Flanagan
- | -
- | -
Blight | Johanna Mason:8
Woof | Cecelia
- | -
- | -
Chaff | Seeder
Peeta Mellark:12 | Katniss Everdeen:12`,
  50: `Panache Barker:9, Loupe:8 | Silka Sharp:9, Carat:8
Alpheus:8, Janus:8 | Camilla:8, Nona:8
Ampert Latier, Lect | Dio, Coil
Urchin:8, Angler:8 | Barba:8, Maritte:9
Hychel, Fisser | Anion, Potena
Miles, Atread | Wellie, Velo
Bircher, Heartwood | Autumn, Ringina
Wefton, Ripman | Notion, Alawna
Ryan, Clayton | Kerna, Midge
Buck, Stamp | Lannie, Peeler
Hull, Tile | Chicory, Blossom
Haymitch Abernathy, Wyatt Callow | Maysilee Donner, Louella McCoy`,
  10: `Facet | Velvereen
Marcus | Sabyn
Circ | Teslee
Mizzen | Coral
Hy | Sol
Otto | Ginnee
Treech | Lamina
Bobbin | Wovey
Panlo | Sheaf
Tanner | Brandy
Reaper Ash | Dill
Jessup Diggs | Lucy Gray Baird`,
  own: `Cass Whitlock | Aurelia Finch
Marlowe Stone | Petra Vance
Jun Okafor | Tessa Wren
Kai Delmar | Isla Reyes
Volt Mercer | Nadia Sparks
Rowan Pike | Odette Lane
Silas Birch | Hazel Thorne
Linus Weft | Mira Santos
Tobias Rye | Clover Hale
Bram Holt | Dalia Moss
Reed Calloway | Juniper Vale
Ash Corrigan | Wilda Crane`,
};

function load(list) {
  const teams = [];
  const tributes = [];
  list.split('\n').forEach((line, i) => {
    const team = { id: newId(), name: '' };
    teams.push(team);
    line.split('|').forEach((group, girls) => {
      for (const entry of group.split(',')) {
        const [name, score] = entry.trim().split(':');
        tributes.push({
          id: newId(), teamId: team.id, photo: '', score: null, skill: Number(score) || null, pronoun: girls ? 'she' : 'he',
          name: name === '-' ? `District ${i + 1} ${girls ? 'girl' : 'boy'}` : name,
        });
      }
    });
  });
  return { teams, tributes };
}

const cast = (id, label, size, arena) => ({ id, label, size, arena, load: () => load(lists[id]) });

export const CASTS = [
  cast('74', '74th Games: Katniss, Peeta, Rue, Cato', 24, 'forest'),
  cast('75', '75th Games, Third Quarter Quell: the victors return', 24, 'clock'),
  cast('50', '50th Games, Second Quarter Quell: Haymitch and 47 others', 48, 'meadow'),
  cast('10', '10th Games: Lucy Gray, Reaper, Coral', 24, 'capitol'),
  cast('own', 'Made-up tributes', 24),
];
