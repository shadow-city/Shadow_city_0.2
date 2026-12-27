# SHADOW CITY: THE LAST WITNESS

A mobile-friendly 3D browser-game starter built with Three.js.

## Files
- `index.html` — game layout and HUD
- `style.css` — responsive mobile interface
- `game.js` — Three.js world, player, vehicle, clues and mission logic
- `manifest.webmanifest` — installable web-app metadata
- `sw.js` — basic offline cache for local project files

## Run it
This project uses JavaScript ES modules, so it must be served from a web server (not opened as a local file).

1. Upload these files to a static host such as GitHub Pages or Netlify.
2. Open the published HTTPS URL on your iPhone or Android phone.
3. On iPhone, use Safari > Share > Add to Home Screen to install the web app.
4. On Android, use Chrome > menu > Install app / Add to Home screen.

Three.js is loaded from jsDelivr, so the first launch requires an internet connection.

## Controls
- Direction buttons: move
- Investigate: collect clues, speak to informant, inspect warehouse
- Sprint: toggle faster movement
- Enter vehicle: near the car, then drive

## Current prototype scope
This is a 3D browser prototype, not a native AAA game. The city, character, car and missions are starter assets made from procedural geometry. It does not yet include production character animation, full vehicle physics, advanced NPC AI, save-game syncing, or native app-store packaging.

## Development roadmap
1. Improve character model and animation.
2. Add proper orbit camera and touch joystick.
3. Add vehicle physics and traffic.
4. Add dialogue trees, mission scripting and save system.
5. Add optimized city assets, audio, post-processing and VFX.
6. Package and test for Android and iOS.
