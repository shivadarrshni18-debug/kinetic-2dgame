# Kinetic Hypsometer — Windward Observatory

A single-screen, responsive HTML5 Canvas arcade game built from the supplied G1603 brief.

## Play
Open [the live game](https://shivadarrshni18-debug.github.io/kinetic-2dgame/) after GitHub Pages is enabled, or open `index.html` locally.

- **A / D** or **← / →**: build flywheel momentum.
- **Space**: brake and stabilize.
- **Touch controls**: available on mobile.
- Build speed above 38%, then keep the gauge needle in the gold band for 1.25 seconds to lock an elevation reading.
- Complete three readings in each of two stages. Water rises, gusts disrupt the gauge, and low momentum near high water can end the run.

## Implementation
- HTML5 Canvas, vanilla JavaScript, CSS; no build step or dependencies.
- Fixed 960×560 logical canvas scales responsively.
- Two stages, 90-second stage timer, momentum physics, calibration hold, rising water, gust events, win/loss and restart states.
- Keyboard, pointer and touch input.

## Deploy with GitHub Pages
1. In repository **Settings → Pages**, choose **Deploy from a branch** if you prefer manual publishing, or use **GitHub Actions** and save.
2. The included workflow publishes the repository root on pushes to `main`.
3. Visit the Pages URL shown in Settings → Pages.

## Local checks
Run `node --check game.js` to validate JavaScript syntax. Open `index.html` in a modern browser to play.
