// Event text uses {1}, {2}... for names and {1 their}, {1 them},
// {1 they}, {1 themself} for that person's pronouns.
// "they" is only used until a gender is chosen.
export const GENDERS = { he: 'Male', she: 'Female' };
export const PRONOUNS = {
  they: { they: 'they', them: 'them', their: 'their', themself: 'themself' },
  she: { they: 'she', them: 'her', their: 'her', themself: 'herself' },
  he: { they: 'he', them: 'him', their: 'his', themself: 'himself' },
};

const TOKEN = /\{(\d+)(?:\s+(they|them|their|themself))?\}/g;

export function playersIn(text) {
  return Math.max(0, ...[...text.matchAll(TOKEN)].map((m) => Number(m[1])));
}

// Splits event text into plain strings and { tribute } parts.
export function parseText(text, people) {
  const parts = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const person = people[Number(m[1]) - 1];
    if (!person) parts.push(m[0]);
    else if (m[2]) parts.push((PRONOUNS[person.pronoun] || PRONOUNS.they)[m[2]]);
    else parts.push({ tribute: person });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export const plainText = (text, people) =>
  parseText(text, people).map((p) => (typeof p === 'string' ? p : p.tribute.name)).join('');
