# Prospect (browser version)

The original browser version of Prospect, a college basketball recruiting and coaching game. It is one HTML file.

This version is kept as it is. New work happens in the desktop version, written in Python: https://github.com/tygerdude/PROSPECT

## Play

```
pip install openpyxl
python build.py            # writes dist/scouting_desk.html
```

Open `dist/scouting_desk.html` in Chrome or Edge. Use **Save progress** to export a save file and **Load progress** to restore it. The desktop version opens the same save files.

## Layout

| Folder | What is in it |
|---|---|
| `src/` | The game: `template.html` (screens, recruiting, roster), `hubui.js` (Team Hub, games, storylines), `hubsim.js` (game simulator), `classgen.js` (recruit class generator), `phrases.js`, `schedteams.js` (the other schools' rosters) |
| `data/` | What `build.py` puts into the page: recruits, starting roster, coach, rival schools, names |
| `build.py` | Puts `src/` and `data/` together into `dist/scouting_desk.html` |
| `desktop/` | An early desktop wrapper (Electron). It expects the built page at `desktop/game/scouting_desk.html`. No longer used |

The tools that generated the data, and the full history of this code before it moved here, are in the PROSPECT project.
