// Training scores as the Gamemakers might give them. Each number is how
// often that score comes up. Careers train for years, so theirs run high.
const CAREER = { 7: 7, 8: 26, 9: 35, 10: 26, 11: 6 };
const OTHERS = { 1: 0.3, 2: 2, 3: 9, 4: 17, 5: 23, 6: 21, 7: 15, 8: 8, 9: 3, 10: 1.4, 11: 0.3 };

function draw(table, rng) {
  let roll = rng.next() * Object.values(table).reduce((a, b) => a + b, 0);
  for (const [score, weight] of Object.entries(table)) if ((roll -= weight) <= 0) return Number(score);
  return 5;
}

// A score set by hand always stands. "skill" is what a known character usually
// earns, and the drawn score lands within a point of it.
export function scoreFor(tribute, isCareer, rng) {
  if (tribute.score) return tribute.score;
  if (tribute.skill) return Math.min(12, Math.max(1, tribute.skill + rng.pick([-1, 0, 0, 1])));
  return draw(isCareer ? CAREER : OTHERS, rng);
}
