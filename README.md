# Christmas Quest 2026

A responsive Christmas treasure-hunt website by **Pranjal Chakraborty**. The game rules and score validation live in C, compiled to WebAssembly with Emscripten. HTML/CSS handle presentation; JavaScript connects the interface to the C exports.

## Files

- `index.html` — welcome page, game, rewards and greeting card
- `style.css` — responsive Christmas-night theme and animations
- `game.c` — level validation and score system
- `main.js` — UI, WebAssembly bridge, effects and gated audio
- `greeting.html` — convenience redirect to the greeting experience

## 1. Install tools

Install [Emscripten](https://emscripten.org/docs/getting_started/downloads.html) and activate its environment. On Windows, open the **Emscripten Command Prompt** (or run `emsdk_env.bat` from your emsdk folder). On macOS/Linux, run `source ./emsdk_env.sh`.

Check installation:

```bash
emcc --version
```

## 2. Compile C to WebAssembly

Run this command in the project folder:

```bash
emcc game.c -O2 -s WASM=1 -s MODULARIZE=1 -s EXPORT_NAME=createGameModule -s EXPORTED_FUNCTIONS='["_game_reset","_game_submit_answer","_game_get_score","_game_get_completed","_game_get_max_score"]' -o game.js
```

Emscripten generates both `game.js` (the loader) and `game.wasm` (the compiled C module). Keep both beside `index.html`.

## 3. Run in VS Code

1. Open the `christmas_quest_2026` folder in VS Code.
2. Compile `game.c` using the command above in the VS Code terminal.
3. Install the **Live Server** extension, if needed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Open the local URL shown by Live Server. Do not open the HTML file directly with `file://`, because browsers block WebAssembly fetches from local files.

Alternatively, with Python installed, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## 4. How the game works

- There are five levels.
- Each correctly completed level awards 20 points.
- The C module prevents a level from awarding points more than once.
- Maximum score is 100.
- 20–40 points: basic greeting.
- 60–80 points: animated greeting card and optional festive melody.
- 100 points: ultimate surprise.
- The browser audio is an original short melody synthesized with Web Audio; it is not a recording of a copyrighted Christmas song. It is only offered on the greeting card for scores of 60 or more.
- Type `PRANJAL` anywhere on the page to reveal the secret message.

## 5. Deployment

This folder is ready for GitHub Pages as a static JavaScript site. Upload `index.html`, `style.css`, and `main.js` (plus `greeting.html` if desired) to a repository and enable Pages from the repository root.

## Customization

Edit the question text and answer choices in `main.js`. Keep the `correct` answer indices aligned with `correct_answers` in `game.c`. If you change the number of levels, update the C arrays and the UI logic together.
