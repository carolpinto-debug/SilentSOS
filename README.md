# SilentSOS

**Tap instead of talk, in an emergency.**

SilentSOS is a full-stack emergency alert app: one tap opens a confirmation, then a
MEDICAL/SAFETY choice, then triggers an alert that notifies your emergency contacts,
displays your medical profile and step-by-step first-aid guidance outward for
bystanders (**Bystander Mode**), and points toward the nearest hospital or police
station.

This is a complete, working implementation with a real backend, a real database, and
a real frontend — built to match the reference design video and implementation plan.

---

## Stack

| Layer | Tech |
|---|---|
| Backend | Node.js, Express, SQLite (`better-sqlite3`), JWT auth, bcrypt |
| Frontend | React 19, Vite, React Router, Tailwind CSS |
| Search | A small dependency-free TF-IDF + cosine-similarity engine (`server/src/utils/textSearch.js`) for free-text symptom matching |

No paid API keys are required to run this end-to-end. Optional Twilio credentials can
be added for real SMS delivery (see below) — without them, notifications are still
fully created and logged in the database, just marked `"simulated"` instead of
`"sent"`.

---

## Quick start

Requires **Node.js 18+** and **npm**.

```bash
# 1. Install dependencies for both the server and the client
npm run install:all

# 2. Copy the env files and adjust if needed (the defaults work out of the box)
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Run both the API and the frontend together
npm run dev
```

- API: `http://localhost:5000`
- App: `http://localhost:5173`

The SQLite database (`server/silentsos.db`) is created and seeded automatically the
first time the server starts — no separate migration step needed. Seeding is
idempotent, so it's safe that it runs on every boot.

Open `http://localhost:5173`, click **Set Up Your SOS**, create an account, fill in
your medical profile and a couple of emergency contacts, then try the SOS button.
Your browser will ask for location permission — allow it (or don't; there's a
Mangaluru-city fallback so the flow still works either way).

### Running the pieces separately

```bash
npm run dev:server   # just the API, on :5000
npm run dev:client   # just the frontend, on :5173
```

### Production build of the frontend

```bash
npm run build:client   # outputs client/dist
```

The server has no build step — `npm start` (inside `server/`) runs it directly.

---

## Project structure

```
silentsos/
├── server/                    Node/Express API
│   ├── src/
│   │   ├── index.js           App entry point
│   │   ├── config.js          Env-driven config (port, JWT secret, max contacts, ...)
│   │   ├── db/
│   │   │   ├── schema.sql     SQLite schema
│   │   │   ├── database.js    Connection + schema bootstrap
│   │   │   └── seed.js        Idempotent seed of reference data
│   │   ├── data/               Seed data: hospitals, police stations, first-aid
│   │   │   │                   content + keywords, 7-language translations
│   │   ├── controllers/       Route handlers (auth, profile, contacts, alerts, ...)
│   │   ├── routes/            Express routers, one per resource
│   │   ├── middleware/        JWT auth guard, centralized error handling
│   │   └── utils/             geo (haversine), textSearch (TF-IDF), hospitalRank,
│   │                           jwt, notify (SMS abstraction)
│   └── .env.example
├── client/                    React/Vite frontend
│   └── src/
│       ├── pages/              Landing, SignIn, SignUp, Dashboard, BystanderMode,
│       │                       Settings, AlertHistory
│       ├── components/         Logo, AppHeader, modals, ProtectedRoute
│       ├── context/            AuthContext
│       └── utils/               geolocation, siren (Web Audio), offlineCache,
│                                 shared condition labels
└── package.json                Root convenience scripts (npm run dev, etc.)
```

---

## What's implemented

**Core flow** (matches the reference video): Landing page → sign up/sign in → SOS
button → "Are you sure?" confirm → MEDICAL/SAFETY choice → Bystander Mode screen
(medical profile, condition-specific first-aid steps, nearest hospital/police,
emergency contacts, live elapsed timer) → Cancel Alert with confirmation.

**Accounts & profile**
- Real auth: register/login with bcrypt-hashed passwords and JWT sessions.
- Medical profile: name, blood group, medical conditions (multi-select), allergies,
  medications, preferred language (7 languages).
- Up to **5** emergency contacts, enforced both client- and server-side.

**Per-alert-type toggles** (in Settings, alongside the existing Siren toggle)
- **Notify nearest hospital** — governs the Medical flow's hospital lookup/notify.
- **Notify nearest police station** — governs the Safety flow's police lookup/notify.
- **Siren** — plays an audible two-tone siren (Web Audio API, no audio file needed)
  during a Safety alert; always has a visible mute control on the Bystander screen,
  because an emergency app should never trap someone with a sound they can't stop.

Emergency contacts are always notified regardless of these toggles — they're the one
channel that's never optional.

**Real geolocation**
- Uses the browser's Geolocation API to get a location fix when an alert is
  triggered, and keeps updating it in the background via `watchPosition` while the
  alert stays active (throttled to avoid spamming the API).
- Falls back to a Mangaluru city-center coordinate if permission is denied or
  unavailable, so the flow still completes.

**Nearest hospital / police directory (India-wide)**
- Seeded with hospitals and police stations for Mangaluru (the pilot city named in
  the implementation plan) in detail, plus flagship government hospitals and city
  police commissionerates for ~19 other major Indian cities, so the nearest-lookup
  has real geographic coverage across the country.
- **Actual "Call" buttons always dial India's verified national emergency numbers**
  — 108 (ambulance) and 100 (police), with 112 as the unified fallback — rather than
  a specific station's number. See **Directory data & safety notes** below for why.
- For medical alerts, hospital selection isn't just "nearest": it blends specialty
  relevance with proximity (`server/src/utils/hospitalRank.js`) — a cardiac unit 3km
  away can outrank a general clinic 1km away for a heart-attack alert.

**Free-text symptom search**
- A small TF-IDF + cosine-similarity engine (`server/src/utils/textSearch.js`), with
  a lightweight synonym-expansion dictionary for informal phrasing, so someone can
  type "clutching chest, sweating" and get matched to the right condition instead of
  needing to already know what it's called.
- Surfaced in Settings as an optional helper above the condition picklist —
  suggestions to add, not a replacement for the existing pill-selection UI.

**First-aid content**
- 12 conditions (Stroke, Heart Attack, Seizure/Epilepsy, Allergic Reaction, Choking,
  Severe Bleeding, Fracture/Broken Bone, Unconsciousness, Burns, Diabetic Emergency,
  Asthma Attack, Other), each with numbered steps and specific warnings, shown on the
  Bystander screen for Medical alerts.

**7-language Bystander screen**
- The fixed chrome text on the Bystander screen (headings, labels, button text) is
  translated into English, Hindi, Kannada, Tulu, Malayalam, Tamil, and Telugu, driven
  by the profile's selected language. See the translation caveat below.

**Alert history**
- A searchable log of past alerts (filter by type, free-text search over condition/
  date/status), reachable from the Dashboard.

**Offline resilience**
- The full Bystander Mode payload is cached client-side the moment it loads
  successfully. If the network drops afterward, the screen keeps showing the last
  known details (with a small "you're offline" notice) instead of going blank —
  the medical profile, first-aid steps, and contact list are exactly the information
  a bystander needs most when things are already going wrong.

**Notifications**
- Every alert notifies all saved emergency contacts; the message includes a Google
  Maps link built from the live coordinates.
- If `TWILIO_*` env vars are set (see `server/.env.example`) and the `twilio`
  package is installed, notifications attempt real SMS delivery. Without them,
  everything still runs — notifications are created and logged with status
  `"simulated"` — and the person holding the phone always has working `tel:` links
  to call contacts, hospitals, or police directly, which needs no backend gateway at
  all.

---

## Directory data & safety notes

This matters enough to call out explicitly, because it's a safety-relevant design
choice, not an oversight:

The hospital and police-station directory in `server/src/data/` is a **small,
illustrative seed dataset** — real institution names and approximate coordinates,
not a live or authoritative government registry. I deliberately did **not** hardcode
specific phone numbers for individual hospitals or police stations, because I can't
verify they're currently correct, and a wrong number in a safety app is worse than
a generic one.

Instead:
- Every "Call" action in the app dials **India's official, verified national
  numbers** — 108 for ambulance, 100 for police, 112 as the unified fallback that
  works nationwide (even without a SIM card). These don't change per city and are
  safe to hardcode.
- The named hospital/police station shown alongside is informational context (what's
  nearby, roughly how far), not the thing being dialed.
- Each directory entry has an optional `direct_phone` field (currently unset) for a
  real deployment to populate with verified local numbers later — the app already
  prefers it over the national number when present.

If you extend this for real-world use: verify any phone numbers you add through an
authoritative source before shipping, and treat the current dataset as a starting
point for geographic coverage, not a finished directory.

---

## Translation notes

The 7-language Bystander screen strings (`server/src/data/translations.js`) are
best-effort translations of common emergency vocabulary, not certified medical
translations — have a native speaker review them before relying on this in
production. Tulu in particular is written in Kannada script, since Tulu has no
widely-used digital script of its own; this is common practice but still worth a
native-speaker pass. First-aid step content itself stays in English in this build;
the `first_aid` table's schema supports per-condition content, so per-language
medical content is a reasonable next step but was out of scope here.

---

## API overview

All routes except `/api/auth/register` and `/api/auth/login` require
`Authorization: Bearer <token>`.

| Method & path | Purpose |
|---|---|
| `POST /api/auth/register` / `/login` | Create an account / sign in |
| `GET /api/auth/me` | Current user |
| `GET/PUT /api/profile` | Medical profile |
| `GET/POST /api/contacts`, `DELETE /api/contacts/:id` | Emergency contacts (max 5) |
| `POST /api/alerts` | Trigger an alert (`{ type: 'medical'|'safety', lat, lng }`) |
| `GET /api/alerts/active` | Resume the current active alert (e.g. after a refresh) |
| `GET /api/alerts/:id` | Full alert payload for the Bystander screen |
| `POST /api/alerts/:id/location` | Push a live location update |
| `POST /api/alerts/:id/cancel` | Cancel an active alert |
| `GET /api/alerts?type=&status=&q=` | Alert history, filterable |
| `GET /api/directory/nearest?type=hospital\|police&lat=&lng=` | Nearest facility |
| `GET /api/directory/hospitals/ranked?lat=&lng=&condition=` | Relevance-ranked hospitals |
| `GET /api/firstaid/conditions` | List of condition keys + labels |
| `GET /api/firstaid/:conditionKey` | First-aid steps + warnings |
| `GET /api/firstaid/search?q=` | Free-text symptom → condition matcher |
| `GET /api/meta` | Blood groups, languages, max-contacts constant |

---

## Testing notes

This build was verified with an actual headless-browser run through the full user
journey (sign up → fill profile → symptom search → add contact → trigger a Medical
alert → verify hospital ranking picked a relevant nearby hospital → cancel → trigger
a Safety alert → cancel → alert history → log out → sign back in) as well as direct
API testing of every endpoint, not just a build-succeeds check. A couple of real bugs
turned up and got fixed along the way — notably a column/value misalignment in the
alert-creation SQL, and a condition-label lookup that only worked for Medical alerts.
There's no automated test suite included; `npm run build:client` and manually
exercising the flow is the fastest way to confirm everything still works after a
change.

---

## Extending this

- **Real SMS**: add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
  to `server/.env` and `npm install twilio --prefix server`.
- **More directory coverage**: add rows to `server/src/data/hospitals.js` /
  `policeStations.js` (with `tags` for hospitals, used by the relevance ranking).
- **More first-aid languages**: extend `server/src/data/firstAid.js` with a
  per-language `steps`/`warnings` structure and thread the profile's language
  through `alertsController.js`'s `buildFullAlertPayload`.


---

## Emergency Readiness enhancement (added)

### New capabilities
- `/api/emergency/plans`: authenticated, account-scoped emergency readiness plans (evacuation, family separation, accessibility, medical, other), ordered steps and editable preparation items.
- `/api/emergency/journeys`: destination and expected-arrival records, configurable grace period, optional owned trusted contact, explicit safe-arrival check-in/cancel, and optional user-submitted last-known coordinates with timestamp.
- `/api/emergency/distress-phrases`: user-defined phrase/message/contact lookup. This is deliberately manual and never listens to or records microphone audio.
- `/readiness`: UI for first-aid lookup, personal plans, journey check-in/cancellation, and distress phrase setup.
- First-aid search now reports conservative `strong-match`, `possible-match`, or `low-confidence` abstention metadata. Scores are explicitly not probabilities.
- `client/public/emergency-guidance.en.json` is a compact versioned English offline reference derived from the existing seeded first-aid dataset; `client/src/utils/offlineGuidance.js` provides local keyword/synonym retrieval after the app has cached/loaded the file.
- Language selection and profile validation are restricted to English (`en`), Kannada (`kn`), and Hindi (`hi`).
- Added visible keyboard focus, subtle hover glow, and reduced-motion support.

### Setup
1. Install Node.js 20 LTS or newer (Node 18+ is supported by the API; Vite's current toolchain may require a newer Node release).
2. Copy `server/.env.example` to `server/.env` and set a unique `JWT_SECRET`; configure the client API base URL according to the existing client README/configuration.
3. From the project root run `npm install`; then `npm run dev` for the existing root scripts, or install/run client and server using their package scripts as documented in the original sections above.
4. Sign in, open **Emergency plans & safe arrival**, add a trusted contact in Settings first if needed, and create plans/journeys/phrases.
5. To test API routes, send the existing bearer token as `Authorization: Bearer <token>` to `/api/emergency/...`.

### Safety and verification limitations
- **Not implemented/verified:** a locally runnable sentence-embedding model and clinically calibrated confidence model. This package keeps the dependency-light TF-IDF + synonym retriever; abstention thresholds are conservative heuristics, not a calibrated clinical confidence. Do not describe this as semantic embedding search.
- **Not implemented:** automatic timed escalation, background monitoring, or actual SMS/phone dispatch for journey check-ins. The API persists journeys and supports manual check-in/cancel; a production deployment needs a reliable server-side scheduler, explicit consent and delivery provider, retry/receipt tracking, abuse controls, and end-to-end testing before enabling escalation.
- Distress phrases are not continuously detected and do not automatically send messages. No hidden recording/surveillance is performed.
- Offline data covers English first-aid reference only. The browser must have loaded/cached the app and dataset at least once; offline facility status, route status, current bed availability, specialist availability, emergency contact delivery, and network-dependent location services cannot be guaranteed.
- Kannada and Hindi are offered as language settings, but this change does not constitute a full professional translation of every existing screen or critical first-aid instruction. Critical medical guidance should be translated and reviewed by qualified medical translators before public deployment.
- Hospital data in the existing project is a static directory and may be incomplete/stale; it does not provide live operating status, bed, ambulance, or specialist availability. Do not infer live availability from rankings.
- Browser location requires permission and HTTPS (except localhost). Browser timers can stop when a tab/device is suspended or closed. A missed check-in is not proof of danger.
- Treat the project as a development build until the remaining limitations are resolved and tests are run on target browsers/devices. Never use it as a replacement for local emergency services.
