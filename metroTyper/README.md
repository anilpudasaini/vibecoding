# Metro Typer

A typing game for learning Melbourne train stations. No build step, no dependencies.

## Run in VS Code
1. Open the `metro-typer` folder in VS Code (File > Open Folder).
2. Install the "Live Server" extension (Ritwick Dey).
3. Right-click `index.html` > "Open with Live Server".

You can also just double-click `index.html` to open it in a browser.
Sound starts after your first click. The pixel font loads from Google Fonts when online and falls back to monospace offline.

## Files
- `index.html`: page structure
- `style.css`: styles, weather effects, pixel look
- `cover.svg`: title screen artwork (click anywhere to start)
- `script.js`: line and station data (top of file), weather, sounds, game logic

## Editing stations
Lines are defined at the top of `script.js` (`LINES`). Each line has a name, colour and a comma-separated list of stations from the city outwards.
