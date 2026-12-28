# Blast Arena · Offline edition

A retro grid battle game with seven arenas. Choose Solo to face bots or Local to play on one shared screen. The four game modes are Classic, Championship, Deathmatch and Team Battle.

## Play

Open the folder's index.html in a browser or serve this folder through GitHub Pages. No build step, database, external packages or game server is required. Browser restrictions on local files may cause fallback audio. For the full offline experience, visit the HTTPS site once and wait for the offline confirmation in the iPhone installation guide. On iPhone, use Safari’s Share menu to add the game to your Home Screen and launch once while connected.

## Controls

- Player 1 uses WASD and Space, or the onscreen controls.
- Player 2 uses the arrow keys and Enter.
- Local setup shows the other key sets and lets players assign connected gamepads.
- Small, medium and large maps support up to 4, 6 and 8 players respectively. Team Battle needs four players.

## Maintenance

The application uses relative paths so it can run inside a GitHub Pages subfolder. The service worker only caches this folder’s files. Increment the version in sw.js whenever updating the game and add any new assets to the cache list.

Run the gameplay checks from this folder with `node tests/gameplay.cjs`. Node is only needed for tests.
