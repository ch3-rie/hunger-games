import { useState } from 'react';
import Avatar from './Avatar.jsx';
import { EventText } from './Game.jsx';
import { plainText } from '../engine/text.js';
import { teamName } from '../data/defaults.js';

const joinNames = (names) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

export default function Results({ game, run, heading }) {
  const [copied, setCopied] = useState('');
  const team = game.rules.winner === 'team';
  const names = joinNames(run.winners.map((w) => w.name));
  const title = team ? `${teamName(game, run.winners[0].teamId)} wins` : `${names} ${run.winners.length > 1 ? 'win' : 'wins'}`;
  const credit = game.rules.tone === 'tame' ? 'Knockouts' : 'Kills';
  const teamIndex = Object.fromEntries(game.teams.map((t, i) => [t.id, i]));

  async function copy() {
    const rounds = run.rounds.map((r) => `${r.title}\n${r.events.map((e) => `- ${plainText(e.text, e.people)}`).join('\n')}`).join('\n\n');
    const places = run.standings.map((s) => `${s.place}. ${s.tribute.name} (${teamName(game, s.tribute.teamId)}), ${credit.toLowerCase()}: ${s.kills}`).join('\n');
    try {
      await navigator.clipboard.writeText(`${title}\n\n${places}\n\n${rounds}\n\nReplay code: ${run.seed}`);
      setCopied('Copied the full story.');
    } catch { setCopied('Your browser blocked copying. Select the text on the page instead.'); }
  }

  return (
    <>
      <h1 ref={heading} tabIndex={-1} className="round-title">{title}</h1>
      <p className="intro">{team ? `Still standing: ${names}. ` : ''}The Games in {run.arena.name.replace(/^The/, 'the')} lasted {run.rounds.at(-1)?.day || 0} {run.rounds.at(-1)?.day === 1 ? 'day' : 'days'}. Replay code: <b className="code">{run.seed}</b></p>
      <div className="toolbar">
        <button type="button" className="btn" onClick={copy}>Copy the full story</button>
        <span role="status">{copied}</span>
      </div>
      <table className="standings">
        <thead><tr><th>Place</th><th>Tribute</th><th className="num">{credit}</th><th>What happened</th></tr></thead>
        <tbody>
          {run.standings.map((s) => (
            <tr key={s.tribute.id} className={s.when ? '' : 'won'}>
              <td className="place">{s.place}</td>
              <td><div className="who"><Avatar tribute={s.tribute} teamIndex={teamIndex[s.tribute.teamId]} /><span><b>{s.tribute.name}</b><small>{teamName(game, s.tribute.teamId)}</small></span></div></td>
              <td className="num" data-label={credit.toLowerCase()}>{s.kills}</td>
              <td className="how">{s.when ? <><EventText text={s.text} people={s.people} /><small>{s.when}</small></> : 'Won the Games'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
