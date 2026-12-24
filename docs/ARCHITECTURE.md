# Architecture

- `index.html`: semantic page shell, HUD, instructions, and controls.
- `styles.css`: responsive visual system and mobile control visibility.
- `game.js`: state machine, simulation update, Canvas rendering, and input bindings.
- `.github/workflows/pages.yml`: static site publishing.

The game uses a single animation loop driven by requestAnimationFrame. Simulation delta time is capped to avoid large physics jumps after tab suspension.
