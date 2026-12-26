import Avatar from './Avatar.jsx';
import ArenaMap from './ArenaMap.jsx';

// Everyone stands on a plate around the arena map. Tributes dim as they fall.
export default function Ring({ tributes, teams, aliveIds, justOut = [], lit = [], children, onPick, arena, hour, danger }) {
  const n = Math.max(tributes.length, 1);
  const size = Math.min(12.5, (Math.PI * 88 / n) * 0.86);
  const teamIndex = Object.fromEntries(teams.map((t, i) => [t.id, i]));
  return (
    <div className="ring" style={{ '--size': `${size}cqw` }}>
      <div className={`ring-map${danger ? ' in-danger' : ''}`}><ArenaMap id={arena} hour={hour} /></div>
      {tributes.map((t, i) => {
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
        const out = aliveIds && !aliveIds.includes(t.id);
        const cls = ['spot', out && 'spot-out', justOut.includes(t.id) && 'spot-just', lit.includes(t.id) && 'spot-lit'].filter(Boolean).join(' ');
        const label = `${t.name || 'Unnamed tribute'}${out ? ' (out)' : ''}`;
        const style = { left: `${50 + 44 * Math.cos(angle)}%`, top: `${50 + 44 * Math.sin(angle)}%` };
        return onPick
          ? <button key={t.id} type="button" className={cls} style={style} title={label} aria-label={`Edit ${label}`} onClick={() => onPick(t.id)}><Avatar tribute={t} teamIndex={teamIndex[t.teamId]} /></button>
          : <span key={t.id} className={cls} style={style} title={label}><Avatar tribute={t} teamIndex={teamIndex[t.teamId]} out={out} /></span>;
      })}
      {children && <div className="ring-center">{children}</div>}
    </div>
  );
}
