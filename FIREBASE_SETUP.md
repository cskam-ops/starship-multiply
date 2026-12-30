# Firebase Realtime Database Setup (3 Minutes · Free Forever)

To connect **up to 50 student iPads** over school Wi-Fi with zero server maintenance:

1. Go to https://console.firebase.google.com/ (sign in with `sing20084219@gmail.com`).
2. Click **Add project** → name it `starship-multiply` → disable Google Analytics (optional) → **Create project**.
3. In the left menu, click **Build → Realtime Database → Create Database**.
4. Choose location **Singapore (`asia-southeast1`)** for the fastest Hong Kong latency!
5. Select **Start in test mode** → **Enable**.
   *(Tip: Later you can set Rules to keep only `/rooms` writable:)*
   ```json
   {
     "rules": {
       "rooms": {
         ".read": true,
         ".write": true
       }
     }
   }
   ```
6. Copy your Database URL (looks like `https://starship-multiply-default-rtdb.asia-southeast1.firebasedatabase.app`).
7. **Connect it to the game** (either way works):
   - **Quickest (no code edit):** Open **Full Board → Teacher Setup** inside the game, paste the URL into **Classroom Multiplayer (Firebase Realtime DB)**, and click **Save Multiplayer URL**.
   - **Permanent for all student iPads (recommended):** Paste that URL into `FIREBASE_DB_URL` inside `config.js`, commit & push to GitHub.

> When `FIREBASE_DB_URL` is left blank, Multiplayer automatically runs in **Built-in Classroom Demo Fleet Mode** so you can preview the Kahoot lobby, 70% transparent ghost ships, Teacher macro view, Support Drones, and M1–M3 stages anytime!
