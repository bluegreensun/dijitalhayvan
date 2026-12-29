# Dijital Hayvan 🐾

*[Türkçe](README.tr.md)*

A tiny pixel-art pet that lives at the bottom of your screen. Feed it, pick it up and throw it, make it run, fly or swim. It never dies; it just gets sad and slow when you forget it.

**[▶ Try it in your browser](https://bluegreensun.github.io/dijitalhayvan/)**, no install needed.

![A dog walking on the grass strip](docs/grass.png)
![A dolphin leaping out of the water strip](docs/water.png)

## Animals

Thirteen animals in a natural, detailed pixel style, in proportion to each other, one on screen at a time. Pick one in the **menu**; the others rest (they get hungry 4× slower).

![All sprites](docs/sprites.png)

| Animal | Walks | Flies | Swims | Ground |
|---|:-:|:-:|:-:|---|
| Cat, Dog, Fox, Horse, Chicken, Sheep | ✓ | | | grass |
| Rabbit (hops) | ✓ | | | grass |
| Frog (hops) | ✓ | | ✓ | your choice |
| Duck | ✓ | ✓ | ✓ | your choice |
| Parrot | ✓ | ✓ | | your choice |
| Bee | | ✓ | | your choice |
| Fish, Dolphin (jumps!) | | | ✓ | water |

## How to play

- **Click** the pet: it shows a heart and gets a little happier. Wakes it up if it is asleep.
- **Double-click** the pet: drops its favourite food next to it.
- **Food** (menu): *favourite food* fills it up and makes it happy, *plain food* only fills it up, a *treat* barely fills but delights it. Too many treats in a row and it shakes its head and says no.
- **Ball** (menu): your pet chases and kicks it around (it floats on water). Grab the ball with the mouse to throw it yourself.
- **Moods**: a very happy pet shows hearts on its own; a sad one ignores the ball, turns its back when clicked and wriggles when picked up. It sleeps lying down and wakes up with a yawn.
- **Bond** (♥ in the menu): each animal's bond grows with time on screen together (while it is not sad) and with care: food, pats and play, up to a daily limit. Five levels, reached in about a week of normal play. It never goes down.
- **Night and seasons**: they follow your clock and calendar. In the evening the strip gets dark and fireflies come out, and pets sleep longer. Snow in winter, flowers and petals in spring, fallen leaves in autumn.
- **Sounds** (menu, off by default): tiny 8-bit sounds made by code, no sound files. Each animal has its own voice when you click it (a sad one sounds lower), plus chewing, kicks, splashes and throws.
- **Drag** the pet and let go to throw it. Birds and bees catch themselves in the air.
- **Click the ground**: the pet goes there.
- **Hover** the pet to see its **fullness** (orange) and **happiness** (pink) bars.
- **Chase the cursor** (menu): a yarn ball appears under your cursor and the pet chases it, wherever the mouse is on the screen. It stays on until you turn it off.
- **Keyboard control**: press `⌘⌥P` (`Ctrl+Alt+P` on Windows/Linux). `←` `→` walk, `↑` / `Space` jump or fly up, `↓` land or dive, `Esc` exits. Arrow keys are only taken while this mode is on.
- **Menu**: click the 🐾 tray icon or **right-click the pet**. Pick an animal, Favourite food, Plain food, Treat, Throw a ball, Chase the cursor, Run, Fly, Swim, Keyboard control, Ground (grass/water), Language (Türkçe, English, Deutsch, Español, Français, 日本語, العربية), Sounds, Open at login, Show tutorial. Right-click the tray icon for a quick menu.

A short tutorial runs on first launch (click the × to skip). Everything except the pet and the thin ground strip lets your clicks through, so the window never gets in the way.

## Work together

Your pet can keep you company while you work. Menu → **Work together**:

- **Focus** for 25 or 50 minutes, with or without a task. The pet calms down, a cloud crosses the sky as time passes and the Menu button shows a thin progress bar. Pause, resume or stop early whenever you like. Afterwards you may take a 5 or 10 minute break; the next session only starts when you start it.
- **Rewards**: every full 25 minutes gives **25 Mil and 1 star**. Finishing a task you spent at least one block on gives 10 Mil, once a day. Nothing is ever taken away, and breaks, idling or feeding earn nothing.
- **What counts**: only time while the app is running. If you close the app or the computer sleeps, the session waits, paused. The app never looks at your keyboard, windows or screen, and tasks stay in your save file.
- **Shop**: hats, glasses, a jasmine necklace, a bow tie, a second keffiyeh and two little houses. Mil cannot be bought and has no real money value. All animals and everything that was free stay free.
- **Album**: your months, your stars and four constellations (5, 10, 20 and 40 stars). Pick the one that shines over your desktop at night.
- **Garden of Hope grows** with your total focus time (1, 3, 5, 10 and 20 hours): a sapling becomes an olive tree, poppies and jasmine bloom, and a kite goes up. It shows in the Gaza theme and never withers.

In the browser demo the save lives in that browser, so use one tab at a time. A sleeping computer is noticed there by the gap in time (over 90 seconds).

## Theme: Gaza — Garden of Hope

An optional theme (menu → **Theme**) that celebrates Palestinian nature, culture and hope: olive trees, red poppies and jasmine, watermelon, a small Palestinian flag, stones, shells and clay pots, white doves that sometimes land near your pet, and butterflies. It follows the real clock: fresh morning light, rich afternoons, golden sunsets, and moonlit nights with fireflies and doves asleep in the olive tree. Water pets get a coast with distant fishing boats. The arrangement changes every day and adapts to your screen width.

![Gaza theme by day](docs/gaza/day.png)
![Gaza theme at sunset](docs/gaza/sunset.png)
![Gaza theme at night](docs/gaza/night.png)

- **Options** (menu): show or hide the flag, turn ambient animations (doves, butterflies, falling leaves, swaying) and decorations on or off. Animations also stop if your system asks for reduced motion.
- **Accessories** (menu, per animal): keffiyeh scarf, watermelon bandana, tatreez collar, poppy, and an olive crown that unlocks at bond ♥5. Off by default; they are drawn over the pet and follow it walking, flying, swimming and sleeping.
- **Little touches**: click the ground under the olive tree and leaves fall; on a flower, petals fly; click a dove and it flies off. A happy pet attracts a butterfly, a sleeping one may get a dove resting beside it, and each new bond level makes a poppy bloom.
- Switching themes never touches your pet, its needs, bond or any other setting. Everything stays inside the thin strip at the bottom: no new click-blocking areas (only a dove standing on the grass takes clicks, briefly).

## Install

Download the latest build from [Releases](../../releases/latest). The builds are not code-signed, so your system asks once whether you trust them.

**macOS** (Intel and Apple Silicon): download `Dijital.Hayvan-…-universal.dmg`, open it and drag **Dijital Hayvan** into **Applications**.
- First launch: right-click the app → **Open** → **Open**. On macOS 15 (Sequoia) and later this button is gone: try to open the app once, then go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**.
- The app has no Dock icon: look for the 🐾 in the menu bar.

**Windows**: `Dijital.Hayvan.Setup.….exe` installs the app; `Dijital.Hayvan.….exe` (portable) runs without installing.
- If SmartScreen says "Windows protected your PC", click **More info → Run anyway**.
- The 🐾 lives in the system tray (it may be hidden under the **^** arrow).

**Linux**: download `Dijital.Hayvan-….AppImage`, make it executable and run it:
```bash
chmod +x Dijital.Hayvan-*.AppImage
./Dijital.Hayvan-*.AppImage
```
- On a Wayland session the app starts itself under X11 (XWayland), because Wayland does not let an app place its own window at the bottom of the screen.
- The 🐾 needs a desktop with a system tray (on GNOME: the AppIndicator extension).

**Updates**: when a new version is out, a **🎁 New version** button appears at the top of the menu and opens the download page.

The game is made and played on macOS. The Windows and Linux builds are tested only automatically (unit tests and a start of the app on GitHub's machines), so if something looks wrong there, please [open an issue](../../issues).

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
| `npm run preview:garden -- out.png` | Render the Gaza theme art and every animal wearing every accessory |
| `npm run icon` | Rebuild `build/icon.png` from the cat sprite |
| `npm run dist` | Package the app for your OS into `dist/` |
| `npm run web` | Build the browser demo into `site/` and serve it at http://localhost:5173 |

## How it works

```
src/
  main/        Electron main process: strip window, tray icon, menu window, save file
  renderer/    Canvas drawing and mouse input (stage = the strip, menu = picker and buttons)
  game/        Pure game logic, no DOM or Electron: easy to test
    sprites/animals.js   the list of animals; food, toys and icons as text
    sprites/detailed/    the animals: natural proportions, many-frame animations
    sprites/garden.js    the Gaza theme art (olive trees, flowers, doves, flag, tatreez...)
    garden.js            Gaza theme: settings, scene layout, doves, accessories
    pet.js               behaviour state machine (idle, move, eat, sleep, dragged, falling)
    focus.js             focus sessions, tasks, Mil: one record, totals are always counted from it
    shop.js              prices and items
    heavens.js           constellations and garden growth
    needs.js             hunger / happiness over time
    world.js             ground mode, food, gravity
    save.js              save file shape + time passed while closed
web/           Browser demo: the page plays the main process, bridge.js replaces preload.cjs
```

The strip is a transparent, always-on-top window as wide as the screen and 220 px tall, sitting just above the Dock / taskbar. It ignores the mouse until the cursor is over the pet.

The save file is `save.json` in the app's user-data folder.

The browser demo runs the same `src/game` and `src/renderer` code in two iframes; `web/demo.js` stands in for the main process (save in `localStorage`, menu as an in-page window). On every push to `main` the `web demo` workflow publishes it to GitHub Pages.

## Add or change an animal

1. Draw it. Each row is a string; `.` is transparent, every other letter is a palette colour. There are two ways:
   - **Simple**, in `src/game/sprites/animals.js`: a `base` picture, a `step` frame (walk/swim) and, for flyers, a `flap` frame as row overrides. Set `legRows`; draw flat colours only: light, outlines, sleeping, blinking and happy eyes are made automatically in `src/game/sprite.js`. See `test/simple-sprite.js` for a tiny example.
   - **Detailed**, like all thirteen animals now, in its own file in `src/game/sprites/detailed/`: drawn light, and `anims` with a time per frame and any number of full frames (`walk`, `run`, `idle`, `eat`, `fly`, `flyEat`, `swim`, `swimEat`, `leap`: only what the animal can do).
2. Give it a `scale` (screen pixels per art pixel), so it is the right size next to the others.
3. Describe what it can do in `src/game/animals.js` and add it to `ANIMAL_ORDER`.
4. Add its name in `src/game/i18n.js`, and where scarves and crowns go in `ANCHORS` in `src/game/garden.js`.
5. `npm run preview -- /tmp/sheet.png` to look at it, `npm test` to check it.

**Quality check (optional).** The repo includes the MIT-licensed [Pixel Art Studio](https://github.com/AnastasiyaW/codex-claude-code-config) skill in `.claude/skills/pixel-art-studio` (plus a reviewer agent in `.claude/agents`) for Claude Code users. To score sprites yourself (needs Python with Pillow and numpy):

```bash
node scripts/export-sprites.js /tmp/frames
python3 .claude/skills/pixel-art-studio/scripts/quality_check.py /tmp/frames/cat-base.png --verbose
```

Its "pillow shading" warning fires on most outlined sprites; check it with your eyes before acting on it.

Translations are welcome too: copy the `en` block in `src/game/i18n.js` and add the language to `LANGS` (add `dir: 'rtl'` for right-to-left scripts); `npm test` checks that nothing is missing. The German, Spanish, French, Japanese and Arabic texts were machine-written: corrections from native speakers are very welcome.

## License

[MIT](LICENSE), code and pixel art alike: use it, change it, share it, also commercially.

Most of the art is original. The dog's body and the walking, running, idling and grazing frames of the fox, horse and rabbit are adapted from CC0 (public domain) art by ScratchIO ([horse](https://opengameart.org/content/animated-horse), [wild animals](https://opengameart.org/content/animated-wild-animals)); thank you!
