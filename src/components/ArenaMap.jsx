import { memo, useId } from 'react';
import { createRng } from '../engine/rng.js';

// Maps are drawn from above on a circle of radius 50. The same arena always looks the same.
function scatter(seed, count, keep = () => true) {
  const rng = createRng(seed);
  const points = [];
  for (let tries = 0; points.length < count && tries < count * 30; tries++) {
    const a = rng.next() * Math.PI * 2;
    const r = Math.sqrt(rng.next()) * 48;
    const p = { x: r * Math.cos(a), y: r * Math.sin(a), k: rng.next() };
    if (keep(p.x, p.y)) points.push(p);
  }
  return points;
}
const far = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) > r;
const all = (...tests) => (x, y) => tests.every((t) => t(x, y));

const Dots = ({ points, colors, min = 1, max = 2.4 }) => points.map((p, i) => (
  <circle key={i} cx={p.x} cy={p.y} r={min + p.k * (max - min)} fill={colors[i % colors.length]} />
));
const Trees = ({ points, colors }) => points.map((p, i) => {
  const s = 1.8 + p.k * 1.8;
  return <path key={i} d={`M${p.x} ${p.y - s}l${s * 0.8} ${s * 1.7}h${-s * 1.6}z`} fill={colors[i % colors.length]} />;
});
const Rocks = ({ points, colors }) => points.map((p, i) => {
  const s = 1.5 + p.k * 3;
  return <path key={i} d={`M${p.x - s} ${p.y}l${s * 0.7} ${-s}l${s} ${s * 0.3}l${s * 0.3} ${s * 0.9}l${-s * 1.3} ${s * 0.4}z`} fill={colors[i % colors.length]} />;
});
// Uneven contour rings, like height lines on a map.
const contour = (cx, cy, r, seed) => {
  const rng = createRng(seed);
  const pts = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const q = r * (0.86 + rng.next() * 0.28);
    return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join('L')}Z`;
};
const wedge = (i, r0, r1) => {
  const at = (h, r) => `${r * Math.sin((h * Math.PI) / 6)} ${-r * Math.cos((h * Math.PI) / 6)}`;
  return `M${at(i, r0)}L${at(i, r1)}A${r1} ${r1} 0 0 1 ${at(i + 1, r1)}L${at(i + 1, r0)}A${r0} ${r0} 0 0 0 ${at(i, r0)}Z`;
};
// The supply horn at the center.
const Horn = ({ x = 0, y = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-5 2.6C-1 3.6 4.6 1.6 5.6-4.2C3.4-1.6-.6-2.6-5-2.8Z" fill="#e3b04b" stroke="#3a2608" strokeWidth=".6" />
    <ellipse cx="-5" cy="-.1" rx="1.3" ry="2.8" fill="#4a3110" stroke="#e3b04b" strokeWidth=".6" />
  </g>
);

const MAPS = {
  forest: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#2f4a33" />
      <path d="M-50 14Q-28 6-14 20T-4 50H-50Z" fill="#b8963f" />
      <path d="M-46 24q14-8 28 4M-44 33q12-6 26 4M-38 42q10-4 20 3" stroke="#92742c" fill="none" strokeWidth="1" />
      <path d="M50-32C38-26 40-12 30-2S24 12 22 18" stroke="#5f9fb5" strokeWidth="2" fill="none" />
      <path d={contour(21, 26, 13, 'lake')} fill="#4c8ba3" stroke="#7cb4c6" strokeWidth=".7" />
      <circle r="12" fill="#6d6146" />
      <Trees points={scatter('pines', 150, all(far(0, 0, 14), far(21, 26, 16), (x, y) => !(x < 0 && y > 9)))} colors={['#1d3324', '#3f6243', '#25402c']} />
      <Horn />
    </>
  ),
  clock: ({ hour }) => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#dcc48c" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={wedge(i, 27, 50)} fill={hour === i ? '#d9622e' : i % 2 ? '#1f5a43' : '#28704f'} stroke="#dcc48c" strokeWidth=".7" />
      ))}
      <Dots points={scatter('jungle', 130, far(0, 0, 30))} colors={['#174534', '#39855f']} min={0.8} max={1.8} />
      <circle r="22" fill="#2f8fa6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-7V-23" stroke="#dcc48c" strokeWidth="1.5" transform={`rotate(${i * 30})`} />)}
      <circle r="8" fill="#dcc48c" />
      <Horn />
    </>
  ),
  meadow: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#7ba04a" />
      <Dots points={scatter('flowers', 130, all(far(0, 0, 9), far(28, -8, 20), (x) => x > -20))} colors={['#f2a3c0', '#f6dc6b', '#f7f1e3', '#c08be0']} min={0.6} max={1.3} />
      <path d="M-18-50C-12-20-24 10-14 50H-50V-50Z" fill="#355c34" />
      <Trees points={scatter('wood', 60, (x) => x < -20)} colors={['#264626', '#4c7a45']} />
      <path d="M12 50C14 34-4 30 2 16" stroke="#7fd0d8" strokeWidth="2.2" fill="none" />
      {[20, 16, 12, 8].map((r, i) => <path key={r} d={contour(29, -9, r, `v${r}`)} fill={['#8a8a76', '#a3a594', '#cfd4cc', '#fbfdfb'][i]} />)}
      <circle cx="29" cy="-9" r="3.2" fill="#e2572b" stroke="#6d2412" strokeWidth="1" />
      <Horn />
    </>
  ),
  capitol: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#4b423a" />
      {[45, 40, 35, 30].map((r, i) => <ellipse key={r} rx={r} ry={r * 0.88} fill={['#857769', '#756859', '#85776a', '#a8906c'][i]} stroke="#3a322b" strokeWidth=".9" />)}
      {[20, 95, 160, 215, 290].map((a) => <path key={a} d="M-3.4-41h6.8v14h-6.8z" fill="#17120e" transform={`rotate(${a})`} />)}
      <path d="M28-34l14 8-6 16-16-8z" fill="#4b423a" />
      <Rocks points={scatter('rubble', 34, (x, y) => Math.hypot(x, y / 0.88) < 28 || (x > 14 && y < -8))} colors={['#d1c1a6', '#6b5d4e', '#8d7e6c']} />
      <path d="M-13 9v-9M-5 9v-9M-14 0h11" stroke="#2a211a" strokeWidth="1.4" />
    </>
  ),
  mirrors: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#8aa4b4" />
      {scatter('facets', 60).map((p, i) => <path key={i} d={`M${p.x} ${p.y}l${6 + p.k * 9} ${-5 + p.k * 4}l${-4} ${9 + p.k * 6}z`} fill={['#e9f3f8', '#b5cbd8', '#6f8c9e', '#cfe0ea'][i % 4]} opacity=".85" />)}
      <path d={contour(-20, 16, 13, 'm1')} fill="#d5ebf5" stroke="#fff" strokeWidth=".8" />
      <path d={contour(22, -20, 11, 'm2')} fill="#c3dfec" stroke="#fff" strokeWidth=".8" />
      <Horn />
    </>
  ),
  desert: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#d09a55" />
      {[-42, -31, -20, -9, 2, 13, 24, 35, 46].map((y, i) => <path key={y} d={`M-50 ${y}q13 ${i % 2 ? -7 : 6} 25 0t25 0t25 0t25 0`} stroke={i % 2 ? '#b57c3c' : '#e2b574'} strokeWidth="1.7" fill="none" />)}
      <Rocks points={scatter('boulders', 26, far(0, 0, 11))} colors={['#8b5a2e', '#a36c3a']} />
      <Dots points={scatter('scrub', 26, far(0, 0, 11))} colors={['#6d7236', '#59602c']} min={0.8} max={1.7} />
      <Horn />
    </>
  ),
  dam: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#4d7348" />
      <path d="M-50-50H50V-24Q0-10-50-24Z" fill="#2f7690" />
      <path d="M-50-25Q0-11 50-25" stroke="#d3d0c4" strokeWidth="4" fill="none" />
      <path d="M3-18l-3 5 4 4-3 5" stroke="#5a2a1b" strokeWidth="1" fill="none" />
      <path d="M8-16C20 0 6 8 14 22S8 40 14 50" stroke="#5aa3b8" strokeWidth="3.4" fill="none" />
      <path d="M-50-8Q-30 14-34 50H-50ZM50-6Q36 16 40 50H50Z" fill="#35532f" />
      <Trees points={scatter('valley', 60, (x, y) => y > -4 && Math.abs(x) > 19)} colors={['#28442a', '#64905c']} />
      <Horn x={-6} y={10} />
    </>
  ),
  city: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#6d6a65" />
      {Array.from({ length: 49 }, (_, i) => {
        const x = (i % 7) * 14 - 48;
        const y = Math.floor(i / 7) * 14 - 48;
        const rng = createRng(`b${i}`);
        const cut = rng.next() * 6;
        return i === 24 ? null : <path key={i} d={`M${x} ${y + cut}l${cut} ${-cut}h${11 - cut}v${7 + rng.next() * 4}l${-4} ${rng.next() * 4 - 2}h-7z`} fill={['#36332f', '#8f897f', '#4b4742', '#a39a8c'][Math.floor(rng.next() * 4)]} />;
      })}
      <Rocks points={scatter('debris', 26, far(0, 0, 8))} colors={['#c1b7a6', '#2a2724']} />
      <Horn x={1} />
    </>
  ),
  ice: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#d5e6ed" />
      <path d={contour(-8, 10, 32, 'ice')} fill="#a9cfde" />
      <path d="M-34 20L-16 14-4 24 12 14 20 24M-16 14L-20-8-6-16M-4 24L-8 38M12 14L10-10" stroke="#f6fcff" strokeWidth="1" fill="none" />
      <Rocks points={scatter('drifts', 26, far(-8, 10, 34))} colors={['#fff', '#a8bfca']} />
      <Horn />
    </>
  ),
  mountain: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#5c6979" />
      {[46, 39, 32, 25, 18, 11].map((r, i) => <path key={r} d={contour(6 - i, -8 + i, r, `p${r}`)} fill={['#6f7d8e', '#8593a3', '#9fadbb', '#bcc8d3', '#dbe4eb', '#fff'][i]} stroke="#57636f" strokeWidth=".5" />)}
      <path d="M1-3L-14 10-10 20-26 34" stroke="#4a5563" strokeWidth="1.2" strokeDasharray="2.4 1.8" fill="none" />
      <Trees points={scatter('low', 34, (x, y) => y > 24)} colors={['#2b3b3a', '#3d504d']} />
      <Horn x={-22} y={24} />
    </>
  ),
  dark: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#0b0a11" />
      {[42, 32, 22].map((r) => <path key={r} d={contour(0, 0, r, `n${r}`)} fill="none" stroke="#2f2a42" strokeWidth=".8" />)}
      <path d="M0 0L26-38 42-20Z" fill="#e8d9a0" opacity=".32" />
      {scatter('eyes', 9, far(0, 0, 14)).map((p, i) => <g key={i} fill="#f0b63f"><circle cx={p.x} cy={p.y} r=".8" /><circle cx={p.x + 2.6} cy={p.y} r=".8" /></g>)}
      <Horn />
    </>
  ),
  random: () => (
    <>
      <rect x="-50" y="-50" width="100" height="100" fill="#2a251d" />
      {[44, 34, 24, 14].map((r) => <path key={r} d={contour(0, 0, r, `r${r}`)} fill="none" stroke="#d8a544" strokeWidth=".7" strokeDasharray="3 2.4" />)}
      <Horn />
    </>
  ),
};

export default memo(function ArenaMap({ id, hour }) {
  const clip = useId();
  const Terrain = MAPS[id] || MAPS.random;
  return (
    <svg className="arena-map" viewBox="-50 -50 100 100" aria-hidden="true">
      <clipPath id={clip}><circle r="49" /></clipPath>
      <g clipPath={`url(#${clip})`}><Terrain hour={hour} /></g>
      <circle r="49" fill="none" stroke="#d8a544" strokeWidth="1.2" />
    </svg>
  );
});
