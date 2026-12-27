// Event text uses {1}, {2}... for names, {1 their}, {1 them}, {1 they},
// {1 themself} for that person's pronouns, and three words from the story:
// {1 weapon}, {1 lost} (an ally who fell) and {1 foe} (someone they have a score to settle with).
// "they" is only used until a gender is chosen.
export const GENDERS = { he: 'Male', she: 'Female' };
export const PRONOUNS = {
  they: { they: 'they', them: 'them', their: 'their', themself: 'themself' },
  she: { they: 'she', them: 'her', their: 'her', themself: 'herself' },
  he: { they: 'he', them: 'him', their: 'his', themself: 'himself' },
};
const STAND_IN = { weapon: 'weapon', lost: 'a lost ally', foe: 'a rival' };

const TOKEN = /\{(\d+)(?:\s+(they|them|their|themself|weapon|lost|foe))?\}/g;

export function playersIn(text) {
  return Math.max(0, ...[...text.matchAll(TOKEN)].map((m) => Number(m[1])));
}

// Splits event text into plain strings and { tribute } parts.
export function parseText(text, people, refs = {}) {
  const parts = [];
  let last = 0;
  const add = (part) => {
    const starts = !parts.length || /[.!?]\s$/.test(parts.at(-1));
    parts.push(typeof part === 'string' && starts ? part.charAt(0).toUpperCase() + part.slice(1) : part);
  };
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) add(text.slice(last, m.index));
    const person = people[Number(m[1]) - 1];
    if (!person) add(m[0]);
    else if (m[2] in STAND_IN) {
      const ref = refs[`${m[1]} ${m[2]}`];
      add(ref?.name ? { tribute: ref } : ref || STAND_IN[m[2]]);
    } else if (m[2]) add((PRONOUNS[person.pronoun] || PRONOUNS.they)[m[2]]);
    else add({ tribute: person });
    last = m.index + m[0].length;
  }
  if (last < text.length) add(text.slice(last));
  return parts;
}

export const plainText = (text, people, refs) =>
  parseText(text, people, refs).map((p) => (typeof p === 'string' ? p : p.tribute.name)).join('');
