# Blast Arena · Offline edition

Plant a bomb, duck around a corner and watch the chain reaction. Play **Solo** against up to four bots or share one screen with **2–8 players** in **Local**. Each of the seven arenas changes how you move or where you can take cover.

| Neon Gardens | Space Station |
| :---: | :---: |
| ![A bomb explodes beside the green fighter, with three more bombs near the Neon Gardens portals](screenshots/neon-gardens.png) | ![Two laser beams cross as explosions destroy crates and award points on Space Station](screenshots/space-station.png) |
| Match portal shapes to warp across the board. The pairs change every 15 seconds. | Leave both glowing lanes before the lasers fire. |

## Play

Open `index.html` in a browser and select **Press Start**. No build step or package installation is required. For full audio and offline support, serve this folder over HTTPS or run a local server from the `blast-arena` folder.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). For a first game, keep **Solo** and **Classic** selected and choose **Start Battle**. Look for the white arrow above your fighter. Your bombs have a three-second fuse, and your own blasts can knock you out.

![Classic setup with Bolt selected against three bots on the 11×11 Copper Yard map](screenshots/copper-yard.png)

## Controls

| Player | Move | Drop a bomb |
| --- | --- | --- |
| Solo | WASD or arrow keys | Space |
| Local P1 | WASD | Space |
| Local P2 | Arrow keys | Enter |

Press **Esc** to pause or resume. On a touchscreen, select **Joystick** or **D-pad** and tap **Bomb**. In Local, the first player can use touch.

Choose **Local → Set Up Local** to see all keyboard layouts and assign connected gamepads. Small, medium and large maps support up to 4, 6 and 8 local players respectively.

## Game modes

| Mode | How to win |
| --- | --- |
| Classic | Be the last fighter standing. Move off striped tiles before the walls close in. |
| Championship | Earn the highest total score over 3 or 5 rounds. You can shuffle arenas between rounds. |
| Deathmatch | Score the most points in 3 minutes. Respawn after 2 seconds with your upgrades and a brief shield. |
| Team Battle | Eliminate both opponents in a 2 vs 2 match. In Solo, a bot joins your team. |

Destroy a crate for **50 points** or knock out a rival with a bomb for **500 points**. Surviving a round earns **250 points** in every mode except Deathmatch.

## Play offline

Load the hosted game while connected. On the title screen, open **Install on iPhone** and wait for **Solo and Local are ready offline**. On iPhone, use **Safari → Share → Add to Home Screen**, then launch the game from the Home Screen once while online.

## Development

Run `node tests/gameplay.cjs` from this folder to check the shared-screen simulation across all map sizes, arenas and modes. Node.js is only needed for the tests.

The game uses relative paths so it can run in a GitHub Pages subfolder. When updating game files, increment the cache version in [sw.js](sw.js) and add any new runtime assets to its cache list. README screenshots stay outside the offline cache.
