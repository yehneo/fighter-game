# fighter-game

A lightweight Street Fighter II-style browser game built with plain HTML, CSS, and JavaScript.

## Features
- Keyboard-controlled player fighter
- CPU-controlled enemy with basic AI behavior
- Health bars + round timer
- Win/loss/draw logic and restart support
- Input and collision bug fixes (prevents control keys from scrolling page, keeps fighters inside arena bounds)

## Controls
- `A` / `D`: Move left/right
- `W`: Jump
- `J`: Punch
- `K`: Kick
- `R`: Restart round

## Run
Open `index.html` directly in a browser, or run a simple local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
