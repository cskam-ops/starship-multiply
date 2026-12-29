# StarWarp: Multiples Run (v2)

3D galaxy spaceship multiplication runner built with **Three.js**, designed for **Primary 1–6** students on **iPad Safari**, hosted free on **GitHub Pages**, with **Google Sheet** grade lookup & score storage.

## What's New in v2
- **Student ID & Year 26–27 Grade Cross-Check**: Students enter IDs like `s26007` (Column B in the roster sheet, matched with `26-27` in Column A).
  - **Primary 1–3 (`Beginner`)**: Shows `7 × 3 = ?` equation + runs **20% slower**.
  - **Primary 4–6 (`Standard`)**: Shows `Multiples of 7` (no equation hint!) + full speed.
- **Laser Firing & Meteor Obstacles**: Tap `FIRE 🔥` (or press `Space`/`W`/`↑`) to blast rocky meteors along the path to the wormholes.
- **Shining Vortex Wormholes & Entry FX**: Multi-layer additive halos, volumetric funnels, orbiting energy shards, hyperspace tunnel rings, and full-screen warp flash.
- **3 Galaxy Sectors**:
  - Multiples `1–10`: **Azure Nebula** (`1.0×` sector speed)
  - Multiples `11–20`: **Solar Frontier** (`1.10×`, +10% faster)
  - Multiples `21+`: **Aurora Core** (`1.21×`, another +10% faster)
- **Upgraded SFX & BGM**: Procedural sci-fi lasers, filtered noise explosions, vortex whoosh, FM chimes, reverb, and low-volume adaptive synthwave BGM (separate Music `🎵` and Sound `🔊` toggles).

## Setup
1. **Update Google Apps Script**: Open your Google Sheet → **Extensions → Apps Script** → replace `Code.gs` with `apps-script/Code.gs` → Save → **Deploy → Manage deployments → Edit → New version** (or New deployment → Web app, Execute as `Me`, Who has access `Anyone`).
2. **Paste `/exec` URL**: Set `SHEET_WEB_APP_URL` in `config.js`.
3. **Upload to GitHub Pages**: Upload all files inside `galaxy-multiples/` (keeping `lib/` and `apps-script/`).
