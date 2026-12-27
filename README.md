# The Hunger Games

An unofficial, fan-made Hunger Games simulator. Load a real cast or enter your own, choose one of 11 arenas, and watch the Games from the reaping to the victor.

**Just want to play?** Double-click `The Hunger Games.html`. It needs no installation, and you can send that one file to anyone.

## Work on it in Cursor

You need [Node.js](https://nodejs.org) 20.19 or newer. In Cursor, choose File > Open Folder, pick this folder, then open the terminal:

```
npm install
npm run dev
```

The page opens in your browser and updates as you save.

| Command | What it does |
| --- | --- |
| `npm test` | Checks that games always finish and the rules hold |
| `npm run build` | Makes a new single-file version at `docs/index.html` |

`The Hunger Games.html` is a copy of that build. Replace it with the new `docs/index.html` after you make changes.

## Where to change things

| To change | Open |
| --- | --- |
| Built-in events | `src/data/events.js` |
| Tags that keep the story consistent | `src/engine/tags.js` |
| What tributes remember between rounds | `src/engine/world.js` |
| How training scores are drawn | `src/engine/scores.js` |
| Arenas, their events and Gamemaker dangers | `src/data/arenas.js` |
| Arena maps | `src/components/ArenaMap.jsx` |
| Real tribute lists and training scores | `src/data/casts.js` |
| District trades, default rules, size limit | `src/data/defaults.js` |
| How often tributes fall, what scores are worth | top of `src/engine/simulate.js` |
| Colors for each time of day | top of `src/styles.css` |

The game logic in `src/engine` does not depend on React. `simulate()` plays the whole game at once from a replay code, and the interface steps through the finished rounds.

Arena details and tribute names come from the books, the films and The Hunger Games Wiki. Where the story gives only a few words about an arena, the rest is invented. Training scores are drawn at random for each game. The text, maps and layout are original.

## Update the live site

GitHub Pages serves `docs/index.html`. After a change, run `npm run build`, then commit and push.

This is an unofficial fan project for personal use. It is not affiliated with The Hunger Games or BrantSteele.
