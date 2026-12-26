export const initials = (name) => {
  // "District 5 girl" becomes 5G, so unnamed tributes can be told apart.
  const unnamed = name.match(/^District (\d+) (\w)/);
  if (unnamed) return unnamed[1] + unnamed[2].toUpperCase();
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const first = [...words[0]][0];
  return (words.length > 1 ? first + [...words.at(-1)][0] : first).toUpperCase();
};

// A photo, or initials on a color shared by the tribute's district.
export default function Avatar({ tribute, teamIndex = 0, out = false }) {
  const hue = Math.round((teamIndex * 137.5 + 40) % 360);
  return (
    <span className={`avatar${out ? ' is-out' : ''}`} style={{ '--hue': hue }} aria-hidden="true">
      {tribute.photo ? <img src={tribute.photo} alt="" /> : <span>{initials(tribute.name)}</span>}
    </span>
  );
}
