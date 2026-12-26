import Choice from './Choice.jsx';
import ArenaMap from './ArenaMap.jsx';
import { ARENAS, ordinal } from '../data/arenas.js';

export default function RulesPanel({ game, patch, seed, setSeed, onReset }) {
  const { rules } = game;
  const set = (change) => patch((g) => ({ rules: { ...g.rules, ...change } }));
  const word = (rules.teamWord.trim() || 'Team').toLowerCase();
  return (
    <div className="rules">
      <fieldset className="arenas">
        <legend>Arena</legend>
        <div>
          {[...ARENAS, { id: 'random', name: 'Surprise me', about: 'The Gamemakers choose when the Games begin.' }].map((a) => (
            <label key={a.id}>
              <input type="radio" name="arena" checked={rules.arena === a.id} onChange={() => set({ arena: a.id })} />
              <ArenaMap id={a.id} />
              <span><b>{a.name}</b><small>{a.games ? `${ordinal(a.games)} Games` : a.id === 'random' ? 'Any arena' : 'Year unknown'}</small>{a.about}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Choice label="Tone" value={rules.tone} onChange={(tone) => set({ tone })} options={{ classic: 'Classic', tame: 'Family friendly' }}
        hint={rules.tone === 'classic' ? 'Tributes fight to the death, as in the books.' : 'Nobody dies. Tributes are tagged, tricked or sent home.'} />
      <Choice label="Pace" value={rules.pace} onChange={(pace) => set({ pace })} options={{ slow: 'Slow', normal: 'Normal', fast: 'Fast' }}
        hint="With 24 tributes: about 20 rounds on slow, 13 on normal, 7 on fast." />
      <Choice label="Who wins" value={rules.winner} onChange={(winner) => set({ winner })} options={{ solo: 'Last tributes standing', team: `Last ${word} standing` }}
        hint={rules.winner === 'team' ? `Like the rule change in the 74th Games, tributes from the same ${word} can win together.` : ''} />
      {rules.winner === 'solo' && (
        <label className="field inline">Number of winners
          <input type="number" min="1" max="20" value={rules.winnerCount} onChange={(e) => set({ winnerCount: Math.min(20, Math.max(1, Math.round(Number(e.target.value)) || 1)) })} />
        </label>
      )}
      <label className="field inline">Hold a feast
        <select value={rules.feastEvery} onChange={(e) => set({ feastEvery: Number(e.target.value) })}>
          <option value="0">Never</option>
          {[2, 3, 4, 5, 6].map((d) => <option key={d} value={d}>Every {d} days</option>)}
        </select>
      </label>
      <label className="check"><input type="checkbox" checked={rules.disasters} onChange={(e) => set({ disasters: e.target.checked })} /> Let the Gamemakers send dangers, such as mutts, fire and floods</label>
      {rules.winner === 'solo' && <label className="check"><input type="checkbox" checked={rules.loyalTeams} onChange={(e) => set({ loyalTeams: e.target.checked })} /> Tributes from the same {word} don’t attack each other until only they are left</label>}

      <label className="field">What to call each group
        <input value={rules.teamWord} maxLength={20} placeholder="Team" onChange={(e) => set({ teamWord: e.target.value })} />
        <small>For example District, House, Section or Team.</small>
      </label>
      <label className="field">Replay code
        <input value={seed} maxLength={40} placeholder="Leave empty for a new game" onChange={(e) => setSeed(e.target.value)} />
        <small>The code from a finished game, with the same cast and rules, plays that game again.</small>
      </label>
      <button type="button" className="btn quiet" onClick={onReset}>Reset everything</button>
    </div>
  );
}
