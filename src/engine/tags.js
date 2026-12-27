/*
  Tags keep the story consistent. They follow a "|" at the end of an event:

    '{2} shoots {1} from cover. | 2?bow'

    1?bow     1 must have a bow          1!weapon  1 must not have a weapon
    1+food    1 gains food               1-food    1 uses up or loses food
    1=2       1 and 2 must be allies     1~2       1 and 2 become allies
    1/2       1 and 2 must be rivals     1#2       1 and 2 share a district
    1>2       1 now has a score to settle with 2
    1@2       1 must already have a score to settle with 2
    split     everyone in the event leaves their alliance
    final     only when three or fewer tributes are left
    classic   not used in family-friendly games

  Things to have: bow spear knife sword axe trident (all count as "weapon"),
  pack food medicine tent rope wire matches.
  Conditions: hurt, hungry, lost (an ally fell), foe (a score to settle), career.

  Without a tag, people who share a calm event must be allies, and nobody
  can take out an ally.
*/
export const WEAPONS = ['bow', 'spear', 'knife', 'sword', 'axe', 'trident'];

export function readTags(source) {
  const [text, tail = ''] = source.split('|').map((s) => s.trim());
  const tags = { need: [], ban: [], gain: [], lose: [], pairs: [], flags: [] };
  for (const word of tail.split(/\s+/).filter(Boolean)) {
    const one = word.match(/^(\d)([?!+-])(\w+)$/);
    const two = word.match(/^(\d)([=~/#>@])(\d)$/);
    if (one) tags[{ '?': 'need', '!': 'ban', '+': 'gain', '-': 'lose' }[one[2]]].push([one[1] - 1, one[3]]);
    else if (two) tags.pairs.push([two[1] - 1, two[2], two[3] - 1]);
    else if (/^(split|final|classic)$/.test(word)) tags.flags.push(word);
    else throw new Error(`Unknown tag "${word}" in: ${source}`);
  }
  return { text, tags };
}
