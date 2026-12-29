# StarWarp: Multiples Run

3D galaxy spaceship multiplication runner built with **Three.js**, designed for **Grade 2–6** students on **iPad Safari**, hosted free on **GitHub Pages**, with live **Google Sheet** score storage & leaderboard.

## Files
- `index.html` — Main game page (Hangar, HUD, Game Over, Scoreboard)
- `styles.css` — Responsive iPad Safari–optimized galaxy UI
- `ships.js` — 8 distinct low-poly 3D battleships (`#2` to `#9`)
- `game.js` — Three.js 3D runner engine, wormholes, speed curve, particles
- `audio.js` — Procedural Web Audio SFX (unlocks on first tap, mute button)
- `sheet.js` — Google Sheets API client with local fallback
- `config.js` — Holds your Google Sheet ID & Apps Script `/exec` URL
- `lib/three.min.js` — Local Three.js copy (works even if school Wi-Fi blocks CDNs)
- `apps-script/Code.gs` — Backend script to paste into your Google Sheet

## 1. Connect Your Google Sheet
Target Sheet: `https://docs.google.com/spreadsheets/d/1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY/edit?gid=0#gid=0`

1. Open your Google Sheet → **Extensions** → **Apps Script**.
2. Paste everything from `apps-script/Code.gs` and click **Save**.
3. Click **Deploy** → **New deployment** → type **Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Authorize and copy the generated `/exec` URL.
5. Open `config.js` and paste that URL into `SHEET_WEB_APP_URL`.

*(Note: Even before setting this URL, the game and scoreboard work locally on each iPad using `localStorage`.)*

## 2. Publish Free on GitHub Pages
1. Create a new **Public** repository on GitHub (e.g. `starwarp-multiples`).
2. Click **Add file → Upload files**, and drag all files inside `galaxy-multiples/` (keeping `lib/` and `apps-script/` folders).
3. Go to **Settings → Pages → Build and deployment**:
   - **Source**: Deploy from a branch
   - **Branch**: `main` / `/ (root)`
4. Wait ~1 minute and share your permanent URL or QR Code with students!
