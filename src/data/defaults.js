import { ARENAS } from './arenas.js';
import { CASTS } from './casts.js';
import { newId } from './ids.js';

export { newId };
export const MAX_TRIBUTES = 60;

// What each district is known for.
export const TRADES = ['Luxury goods', 'Masonry', 'Technology', 'Fishing', 'Power', 'Transportation', 'Lumber', 'Textiles', 'Grain', 'Livestock', 'Agriculture', 'Coal mining'];

export function makeTribute(teamId, name = '', pronoun = 'they', photo = '') {
  return { id: newId(), teamId, name, pronoun, photo, score: null, skill: null };
}

export const DEFAULT_RULES = {
  teamWord: 'District', arena: 'forest', tone: 'classic', pace: 'normal',
  winner: 'solo', winnerCount: 1, feastEvery: 4, disasters: true, loyalTeams: true, customOnly: false,
};

export const defaultGame = () => ({ version: 2, rules: { ...DEFAULT_RULES }, ...CASTS.find((c) => c.id === '74').load(), customEvents: [], disabledEvents: [] });

export const teamName = (game, teamId) => {
  const i = game.teams.findIndex((t) => t.id === teamId);
  return game.teams[i]?.name.trim() || `${game.rules.teamWord.trim() || 'Team'} ${i + 1}`;
};

// Shown under a district's name, unless it was renamed.
export const tradeOf = (game, teamId) => {
  const i = game.teams.findIndex((t) => t.id === teamId);
  return game.rules.teamWord.trim() === 'District' && !game.teams[i]?.name.trim() ? TRADES[i] || '' : '';
};

const OLD_ODDS = { underdog: 3, favorite: 10 };
const inRange = (n) => (n >= 1 && n <= 12 ? Math.round(n) : null);
// Older casts had one fixed score each. Keep it as the usual score, except the old default of 6.
function readScore(t, version) {
  if (version >= 2) return { score: inRange(t.score), skill: inRange(t.skill) };
  const old = inRange(t.score) || OLD_ODDS[t.odds];
  return { score: null, skill: old && old !== 6 ? old : null };
}

// Checks a loaded file and fills in anything missing. Returns null if it isn't a cast.
export function readGame(data) {
  if (!data || !Array.isArray(data.teams) || !Array.isArray(data.tributes)) return null;
  const teams = data.teams.filter((t) => t && t.id).map((t) => ({ id: String(t.id), name: String(t.name || '') }));
  const ids = new Set(teams.map((t) => t.id));
  const tributes = data.tributes.filter((t) => t && ids.has(String(t.teamId))).slice(0, MAX_TRIBUTES).map((t) => ({
    ...makeTribute(String(t.teamId)), id: String(t.id || newId()), name: String(t.name || ''),
    pronoun: ['she', 'he'].includes(t.pronoun) ? t.pronoun : 'they',
    photo: /^(data:image\/|https?:)/.test(t.photo || '') ? t.photo : '',
    ...readScore(t, data.version),
  }));
  const customEvents = (Array.isArray(data.customEvents) ? data.customEvents : []).filter(
    (e) => e && e.id && typeof e.text === 'string' && e.n > 0 && Array.isArray(e.phases) && Array.isArray(e.out) && Array.isArray(e.by)
      && [...e.out, ...e.by].every((i) => Number.isInteger(i) && i >= 0 && i < e.n),
  );
  const rules = { ...DEFAULT_RULES, ...data.rules };
  if (rules.arena === 'island') rules.arena = 'clock';
  if (rules.arena !== 'random' && !ARENAS.some((a) => a.id === rules.arena)) rules.arena = DEFAULT_RULES.arena;
  return {
    version: 2, teams, tributes, customEvents, rules,
    disabledEvents: Array.isArray(data.disabledEvents) ? data.disabledEvents : [],
  };
}

// The first version opened with a made-up cast. If it was never edited, start fresh.
export const isOldExample = (game) => game?.tributes.length === 24 && game.tributes[0].name === 'Aurelia Finch'
  && game.tributes[23].name === 'Wilda Crane' && game.tributes.every((t) => t.name && !t.photo);
