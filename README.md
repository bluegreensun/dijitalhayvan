# Dijital Hayvan 🐾

*[Türkçe](README.tr.md)*

A tiny pixel-art pet that lives at the bottom of your screen. Feed it, pick it up and throw it, make it run, fly or swim. It never dies; it just gets sad and slow when you forget it.

![A dog walking on the grass strip](docs/grass.png)
![A dolphin swimming in the water strip](docs/water.png)

## Animals

Ten animals, one on screen at a time. The others rest in the **Stable** (they get hungry 4× slower there).

![All sprites](docs/sprites.png)

| Animal | Walks | Flies | Swims | Ground |
|---|:-:|:-:|:-:|---|
| Cat, Dog, Fox, Horse, Chicken | ✓ | | | grass |
| Duck | ✓ | ✓ | ✓ | your choice |
| Parrot | ✓ | ✓ | | your choice |
| Bee | | ✓ | | your choice |
| Fish, Dolphin (jumps!) | | | ✓ | water |

## How to play

- **Click** the pet: it shows a heart and gets a little happier. Wakes it up if it is asleep.
- **Double-click** the pet: drops food next to it.
- **Drag** the pet and let go to throw it. Birds and bees catch themselves in the air.
- **Click the ground**: the pet goes there.
- **Hover** the pet to see its **fullness** (orange) and **happiness** (pink) bars.
- **Follow the mouse** (🐾 menu): a yarn ball appears under your cursor and the pet chases it.
- **Keyboard control**: press `⌘⌥P` (`Ctrl+Alt+P` on Windows/Linux). `←` `→` walk, `↑` / `Space` jump or fly up, `↓` land or dive, `Esc` exits. Arrow keys are only taken while this mode is on.
- **Menu bar / tray icon** 🐾: Feed, Run, Fly, Swim, Follow the mouse, Keyboard control, Ground (grass/water), Stable, Show tutorial, Language, Open at login.

A short tutorial runs on first launch (click the × to skip). Everything except the pet and the thin ground strip lets your clicks through, so the window never gets in the way.

## Install

Download the latest build from [Releases](../../releases): `.dmg` (macOS), `.exe` (Windows) or `.AppImage` (Linux).

The builds are not code-signed. On macOS, right-click the app → **Open** the first time.

## Run from source

```bash
git clone <this repo>
cd dijitalhayvan
npm install
npm start
```

| Command | What it does |
|---|---|
| `npm start` | Run the app |
| `npm test` | Unit tests for the game logic |
| `npm run preview -- out.png` | Render every sprite into a PNG sheet |
| `npm run icon` | Rebuild `build/icon.png` from the cat sprite |
| `npm run dist` | Package the app for your OS into `dist/` |

## How it works

```
src/
  main/        Electron main process: strip window, tray menu, stable window, save file
  renderer/    Canvas drawing and mouse input (stage = the strip, stable = the picker)
  game/        Pure game logic, no DOM or Electron: easy to test
    sprites/animals.js   all the pixel art, as text
    pet.js               behaviour state machine (idle, move, eat, sleep, dragged, falling)
    needs.js             hunger / happiness over time
    world.js             ground mode, food, gravity
    save.js              save file shape + time passed while closed
```

The strip is a transparent, always-on-top window as wide as the screen and 220 px tall, sitting just above the Dock / taskbar. It ignores the mouse until the cursor is over the pet.

The save file is `save.json` in the app's user-data folder.

## Add or change an animal

1. Draw it in `src/game/sprites/animals.js`. Each row is a string; `.` is transparent, every other letter is a palette colour. Spaces are ignored (use them to group columns by 4). Add a `step` frame (walk/swim) and, for flyers, a `flap` frame as row overrides.
2. Describe what it can do in `src/game/animals.js` and add it to `ANIMAL_ORDER`.
3. Add its name in `src/game/i18n.js`.
4. `npm run preview -- /tmp/sheet.png` to look at it, `npm test` to check it.

Draw flat colours only: light (a warm highlight on top/left edges, a cool shadow on bottom/right edges) is added automatically in `src/game/sprite.js`.

**Quality check (optional).** The repo includes the MIT-licensed [Pixel Art Studio](https://github.com/AnastasiyaW/codex-claude-code-config) skill in `.claude/skills/pixel-art-studio` (plus a reviewer agent in `.claude/agents`) for Claude Code users. To score sprites yourself (needs Python with Pillow and numpy):

```bash
node scripts/export-sprites.js /tmp/frames
python3 .claude/skills/pixel-art-studio/scripts/quality_check.py /tmp/frames/cat-base.png --verbose
```

Its "pillow shading" warning fires on most outlined sprites; check it with your eyes before acting on it.

Translations are welcome too: copy the `en` block in `src/game/i18n.js`.

## License

[MIT](LICENSE). All pixel art in this repo is original and under the same license.
