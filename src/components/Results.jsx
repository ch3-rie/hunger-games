import { useState } from 'react';
import Avatar from './Avatar.jsx';
import EventText from './EventText.jsx';
import StoryLog from './StoryLog.jsx';
import { plainText } from '../engine/text.js';
import { teamName } from '../data/defaults.js';

const joinNames = (names) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

export const winnerLine = (game, run) => {
  if (game.rules.winner === 'team') return `${teamName(game, run.winners[0].teamId)} wins`;
  return `${joinNames(run.winners.map((w) => w.name))} ${run.winners.length > 1 ? 'win' : 'wins'}`;
};

// Used at the end of a game and for past games. "game" only needs teams and rules.
export default function Results({ game, run, heading, children }) {
  const [copied, setCopied] = useState('');
  const [view, setView] = useState('standings');
  const title = winnerLine(game, run);
  const credit = game.rules.tone === 'tame' ? 'Knockouts' : 'Kills';
  const teamIndex = Object.fromEntries(game.teams.map((t, i) => [t.id, i]));
  const days = run.rounds.at(-1)?.day || 0;

  async function copy() {
    const rounds = run.rounds.map((r) => `${r.title}\n${r.events.map((e) => `- ${plainText(e.text, e.people, e.refs)}`).join('\n')}`).join('\n\n');
    const places = run.standings.map((s) => `${s.place}. ${s.tribute.name} (${teamName(game, s.tribute.teamId)}), ${credit.toLowerCase()}: ${s.kills}`).join('\n');
    try {
      await navigator.clipboard.writeText(`${title}\n\n${places}\n\n${rounds}\n\nReplay code: ${run.seed}`);
      setCopied('Copied the full story.');
    } catch { setCopied('Your browser blocked copying. Select the text on the page instead.'); }
  }

  return (
    <>
      <h1 ref={heading} tabIndex={-1} className="round-title">{title}</h1>
      <p className="intro">
        {game.rules.winner === 'team' ? `Still standing: ${joinNames(run.winners.map((w) => w.name))}. ` : ''}
        The Games in {run.arena.name.replace(/^The/, 'the')} lasted {days} {days === 1 ? 'day' : 'days'}. Replay code: <b className="code">{run.seed}</b>
      </p>
      <div className="toolbar">
        <button type="button" className="btn" aria-pressed={view === 'standings'} onClick={() => setView('standings')}>Standings</button>
        <button type="button" className="btn" aria-pressed={view === 'story'} onClick={() => setView('story')}>Full story</button>
        <button type="button" className="btn quiet" onClick={copy}>Copy the full story</button>
        {children}
        <span role="status">{copied}</span>
      </div>
      {view === 'story' ? <StoryLog rounds={run.rounds} tributes={run.tributes} /> : (
        <table className="standings">
          <thead><tr><th>Place</th><th>Tribute</th><th className="num">{credit}</th><th>What happened</th></tr></thead>
          <tbody>
            {run.standings.map((s) => (
              <tr key={s.tribute.id} className={s.when ? '' : 'won'}>
                <td className="place">{s.place}</td>
                <td><div className="who"><Avatar tribute={s.tribute} teamIndex={teamIndex[s.tribute.teamId]} /><span><b>{s.tribute.name}</b><small>{teamName(game, s.tribute.teamId)}</small></span></div></td>
                <td className="num" data-label={credit.toLowerCase()}>{s.kills}</td>
                <td className="how">{s.when ? <><EventText event={s} outIds={[]} /><small>{s.when}</small></> : 'Won the Games'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
