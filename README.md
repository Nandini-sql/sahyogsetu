# SahyogSetu — Zero-Commission Worker Marketplace

Full-stack project: **real backend (Node.js + Express + SQLite)** + **multi-page frontend** (Home, Services, Cooperatives, How It Works, Pricing, Login/Signup, Emergency SOS, Hindi/English/Marathi language switch, Google Maps).

This is **not a dummy/mock demo** — signup creates a real hashed-password row in a SQLite database file, login checks against it and issues a real JWT, bookings and SOS calls are permanently stored, and the map/worker search pulls live data from the API.

---

## 1. Folder structure

```
sahyogsetu/
├── backend/           # Node.js + Express + SQLite API
│   ├── server.js
│   ├── package.json
│   ├── .env.example   # copy to .env
│   ├── db/
│   │   ├── database.js   # schema (auto-creates sahyogsetu.db on first run)
│   │   └── seed.js       # inserts sample real cooperatives/workers/services
│   ├── routes/           # auth, services, cooperatives, bookings, sos
│   └── middleware/auth.js
└── frontend/           # plain HTML/CSS/JS, no build step needed
    ├── index.html, services.html, cooperatives.html, how-it-works.html, pricing.html
    ├── css/style.css
    ├── js/main.js        # talks to the backend API
    ├── locales/en.json, hi.json, mr.json
    └── partials/nav.html, footer.html
```

## 2. Run the backend

Requires **Node.js 18+** (download from nodejs.org).

```bash
cd sahyogsetu/backend
npm install
cp .env.example .env
# open .env and set a random JWT_SECRET, and (optionally) your Google Maps API key
npm run seed      # populates real sample cooperatives / workers / services
npm start         # starts API at http://localhost:5000
```

Check it worked: open `http://localhost:5000/api/health` — you should see `{"status":"ok"}`.

## 3. Run the frontend

The frontend is plain HTML/CSS/JS — no npm build needed. But it must be served over `http://`, not opened as a `file://` path (browsers block `fetch()` calls to partials/JSON from `file://`).

Easiest option: install the **"Live Server"** extension in VS Code, right-click `frontend/index.html` → "Open with Live Server". It will open at something like `http://127.0.0.1:5500`.

Or, from the `frontend` folder, run any static server, e.g.:
```bash
cd sahyogsetu/frontend
npx serve .
```

Make sure the backend (`http://localhost:5000`) is running at the same time.

## 4. Google Maps setup (Cooperatives page map)

1. Go to https://console.cloud.google.com/ → create a project (free tier is enough for a demo/SIH project).
2. Enable **"Maps JavaScript API"**.
3. Create an API key under **APIs & Services → Credentials**.
4. Restrict the key to your domain/localhost (recommended) and paste it into `backend/.env` as `GOOGLE_MAPS_API_KEY`.
5. Restart the backend (`npm start`). The Cooperatives page fetches this key from `/api/config` at runtime — it is never hardcoded in the HTML.

Without a key, the Cooperatives page still shows the full cooperative list; only the visual map is skipped, with a note explaining why.

## 5. What's real vs. what you still need to add

**Already fully working:**
- Signup/Login with bcrypt password hashing + JWT, stored in SQLite (`backend/db/sahyogsetu.db`)
- Services list, workers-by-service, distance sorting (haversine formula) from your browser's real geolocation
- Cooperative directory + Google Maps markers pulling live DB data
- Bookings tied to the logged-in user, persisted permanently
- SOS button logs every emergency tap (type + location + timestamp) to `sos_logs` table and shows the right emergency number
- Hindi / English / Marathi language switching across all pages

**You'll want to add before a real production launch:**
- SMS/OTP verification for phone numbers (needs an SMS gateway like MSG91/Twilio — paid)
- Real payment gateway if you want in-app payment instead of pay-worker-directly (e.g., Razorpay)
- Admin panel for cooperative registration approval
- HTTPS + a real domain, and moving `JWT_SECRET`/API keys to a proper secrets manager for deployment

---

### Quick demo login flow
1. Open `index.html` in the browser (via Live Server) → click the profile icon (top right) → "Create one" → sign up with a User ID + password.
2. You're now logged in (JWT stored in `localStorage`), the avatar shows your initial.
3. Go to Services → pick "Electrician" → click "Book Now" on Ramesh Verma → enter an address → booking is saved for your account.
4. Click the red "EMERGENCY SOS" button any time to see the logged-location SOS flow.
