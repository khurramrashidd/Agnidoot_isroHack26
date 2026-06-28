# 🔆 AGNIDOOT — Aditya-L1 Solar-Flare Early-Warning Console

A physics-informed early-warning prototype for **ISRO Bharatiya Antariksh Hackathon (BAH) 2026 · PS-15** — *Forecasting / Nowcasting of solar flares using combined soft + hard X-ray data from Aditya-L1.*

AGNIDOOT fuses **SoLEXS** (soft X-ray, thermal) and **HEL1OS** (hard X-ray, non-thermal) and exploits the **Neupert effect** — the hard-X burst behaves like the *time-derivative* of the soft-X flux and peaks **minutes before** it — to issue a flare alert *ahead* of the soft-X peak.

> ⚠️ **This is a demonstration prototype.** The data stream is a physics-**inspired simulation**, not live spacecraft telemetry. It exists to show the concept and UX for the idea-submission round (no real model/data pipeline is required at this stage).

---

## ✨ What it does

- **Live dual-band light curves** — SoLEXS soft (amber), HEL1OS hard (red), and `d/dt(SXR)` (dashed). Watch the **hard-X precursor lead the soft-X rise**.
- **Flare-readiness gauge** — a leaky "energy-reservoir" charged by the hard-X precursor, so it climbs *before* the peak.
- **Forecast verdict** — predicted class, lead time and confidence, issued during the rise.
- **Pareto sensitivity slider** — trade **lead-time** against **false-alarm** rate. Strong flares (X/M) are reliably caught; weak ones stay *nowcast-only* — exactly the trade-off the slider controls.
- **Auto-generated flare catalogue** — every detected event is logged (saved to your Google account via Firestore, or to the browser in demo mode).
- **Light mode by default**, one-tap **dark mode**, fully **responsive** (phone / tablet / desktop), and **offline-capable** by design.
- **"Inject demo flare"** button — fire a strong M/X event on demand (great for live demos & screenshots).

---

## 🧰 Tech stack

| Layer | Choice |
|---|---|
| UI | **React 19** + **Vite 8** |
| Auth & DB | **Firebase 12** (Google Sign-In + Cloud Firestore) |
| Charts | hand-built **SVG** (no heavy chart deps) |
| Fonts | Space Grotesk + JetBrains Mono |
| Hosting | **Firebase Hosting** |

---

## 🚀 Run it locally (VS Code)

**Prerequisite:** [Node.js](https://nodejs.org) **20.19+ or 22.12+** (`node -v` to check).

1. Open the project folder in **VS Code** (`File → Open Folder…`).
2. Open a terminal (`` Ctrl+` ``) and install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open the printed URL (usually **http://localhost:5173**).

That's it — it runs immediately in **demo mode** (no Firebase needed). Click **Inject demo flare** and watch the precursor.

> 💡 Recommended VS Code extensions: *ESLint*, *Prettier*, *Simple React Snippets*.

---

## 🔥 Set up Firebase (Google sign-in + cloud catalogue)

Optional — only needed if you want Google login and cloud-saved catalogues. Skipping this keeps everything working locally.

### 1. Create a project
- Go to <https://console.firebase.google.com> → **Add project** → name it `agnidoot` → create.

### 2. Register a Web app
- Project home → click the **`</>`** (Web) icon → register an app (nickname `agnidoot-web`).
- Copy the `firebaseConfig` object it shows you.

### 3. Add your keys
Open **`src/firebase/config.js`** and paste the values into the `hardCoded` object:
```js
const hardCoded = {
  apiKey: 'AIza…',
  authDomain: 'agnidoot.firebaseapp.com',
  projectId: 'agnidoot',
  storageBucket: 'agnidoot.appspot.com',
  messagingSenderId: '1234567890',
  appId: '1:1234567890:web:abc…',
}
```
*(Or copy `.env.example` → `.env` and fill the `VITE_FB_*` variables instead — those win if present.)*

### 4. Enable Google sign-in
- Firebase Console → **Build → Authentication → Get started → Sign-in method → Google → Enable → Save.**

### 5. Create the database
- **Build → Firestore Database → Create database → Production mode →** pick a region (e.g. `asia-south1`).
- Open the **Rules** tab and paste the contents of **`firestore.rules`** (each user can only read/write their own catalogue), then **Publish**.

Restart `npm run dev` — the button now reads **Sign in**, and your detected flares sync to your account.

---

## ☁️ Deploy to Firebase Hosting

1. Install the CLI (once):
   ```bash
   npm install -g firebase-tools
   ```
2. Log in:
   ```bash
   firebase login
   ```
3. Point the project at your Firebase project — edit **`.firebaserc`** and replace `YOUR_FIREBASE_PROJECT_ID`, *or* run:
   ```bash
   firebase use --add
   ```
4. Build the production bundle:
   ```bash
   npm run build
   ```
5. Deploy:
   ```bash
   firebase deploy --only hosting
   ```
   The CLI prints your live URL, e.g. `https://agnidoot.web.app` — put **that link in your PPT**.

> If you enabled Authentication, add your hosting domain under **Authentication → Settings → Authorized domains** (`*.web.app` / `*.firebaseapp.com` are added automatically; add a custom domain if you use one).

---

## 📸 Capturing a screenshot for the PPT

1. Open the live site (or `npm run dev`).
2. Click **Inject demo flare**.
3. ~5–7 seconds later the soft-X has risen and the hard-X precursor is clearly ahead of it — grab the screenshot then. Try both light and dark.

---

## 📁 Project structure

```
agnidoot/
├─ index.html
├─ firebase.json            # Hosting config (SPA rewrite + caching)
├─ firestore.rules          # Per-user security rules
├─ .firebaserc              # ← set your project id
├─ .env.example             # optional env-var config
├─ vite.config.js
└─ src/
   ├─ App.jsx               # composition: auth + catalogue + engine
   ├─ lib/simulator.js      # the Neupert-effect flare engine
   ├─ firebase/             # config, init, auth, Firestore store
   ├─ hooks/                # theme, clock, engine loop
   ├─ components/           # TopBar, chart, gauge, verdict, slider, table…
   └─ styles/global.css     # the "solar observatory" design system
```

---

## 🧪 Notes for judges / honesty

- The simulator is **physics-inspired**, not a trained model: it reproduces the *qualitative* Neupert relationship (`hard-X ≈ d/dt(soft-X)`) and the lead-time-vs-false-alarm trade-off, so the UX and value proposition are real even though the numbers are synthetic.
- The instrument bands shown (SoLEXS ~1–22 keV, HEL1OS ~10–150 keV, 1 s cadence) match Aditya-L1's payloads; the production system would ingest the same channels from **ISSDC / PRADAN**.

---

*Built for BAH 2026 · "AGNIDOOT — Herald of Fire."*
