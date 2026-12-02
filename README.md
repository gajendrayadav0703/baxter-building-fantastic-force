# Baxter Building — Fantastic Force (Nexus Command Center)

> **NEXUS PROTOCOL: EVERY CRISIS HAS A RESPONSE.**  
> Full-stack MERN operations platform built for coordinated superhero mission dispatching, mathematical schedule conflict prevention, skill-weighted multi-hero resolution, and real-time crisis telemetry.

---

## Core Capabilities

- **Role-Based Command Architecture (`commander`, `hero`, `operator`)**
  - **Commander:** Full tactical dispatch control—create & configure missions (Threat Level, Priority, Squad Size, Sector, Window), deploy/release squads, override or extend expired missions, and manage hero duty/rest status.
  - **Hero:** Dedicated Field Operations dashboard (`/hero-dashboard`) restricted strictly to their own allotted missions, where each operative logs field notes and pushes their personal skill-weighted contribution slider.
  - **Operator:** Live Surveillance hub (`/operator-dashboard`), Threat Intelligence analytics, Vanguard Leaderboard, and Signal Hub monitoring.
- **Emergency Dispatching & Squad Sync Engine (`recommendService.js`)**
  - Interactive 5-protocol emergency launchpad (Fire Emergency, Flood Rescue, City Under Attack, Medical Emergency, Tech Crisis).
  - Pre-dispatch & in-mission **0–100 Fit Score** ranking across Skill Coverage (`45` pts), Power Suitability (`25` pts), Availability (`20` pts), and Workload Balance (`10` pts).
- **Mathematical Conflict Detection Engine (`conflictService.js`)**
  - Prevents double-booking and unsafe deployments via interval overlap verification (`A_start < B_end && A_end > B_start`), resting/unavailable guards, blackout `unavailabilityWindows` checks, `maxConcurrentMissions` enforcement, and live reconciliation of expired recovery windows.
- **Skill-Weighted Multi-Hero Contributions (`contributionService.js`)**
  - Missions requiring multiple operatives (e.g., `requiredTeamSize: 3`) compute combined mission completion from each assigned hero's weighted skill share. `100%` completion is locked until **all required squad slots** are deployed and completed.
- **Automatic Deadline Expiry & Late Recovery (`missionExpiryService.js`)**
  - Periodically and on-read checks mission deadlines (`endTime`). Overdue `planned` / `active` missions automatically transition to `failed` and apply Power Level & Tactical Rating penalties to assigned operatives.
  - Commanders can trigger **Reopen & Extend Window** (`POST /api/missions/:id/reopen`), flagging late completions (`isLateRecovery`) with reduced half-credit recovery rewards.
- **Real-Time Telemetry & 2-Column Mission Control**
  - Live MongoDB aggregations power Threat Intelligence, Vanguard Leaderboard, and Signal Hub.
  - Split Mission Control view separates Active/Pending/Failed incidents from a compact, collapsible Completed Mission Archive deck.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3.4, React Router DOM 6, Framer Motion, Lenis, Lucide React, Simplex Noise |
| **Backend** | Node.js LTS, Express.js 4, Mongoose ODM 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS |
| **Database** | MongoDB (Local Community Server or MongoDB Atlas) |
| **Testing** | Node.js built-in test runner (`node --test` + `node:assert/strict`) |

---

## Project Structure

```text
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                  # Express app, Helmet, CORS, routes, error handlers
│       ├── server.js               # MongoDB startup, auto-seeding, periodic expiry sync
│       ├── config/                 # env.js (Zod env validation), db.js (Mongoose connect)
│       ├── models/                 # User, Hero, Mission, Assignment schemas
│       ├── middleware/             # authMiddleware (JWT), roleMiddleware (RBAC), errorHandler
│       ├── services/               # conflictService, recommendService, contributionService,
│       │                           # missionExpiryService, analyticsService
│       ├── controllers/            # auth, hero, mission, assignment controllers
│       ├── routes/                 # /api/auth, /api/heroes, /api/missions, /api/assignments, /api/dashboard
│       ├── validators/             # authValidator (Zod schemas)
│       └── tests/                  # auth.test.js, dispatchEngine.test.js
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js              # Dev server on port 5180 + /api proxy to :5000
│   ├── public/                     # Custom favicon.svg, hero portraits, background video/poster
│   └── src/
│       ├── api/                    # Fetch-based API client & resource helpers
│       ├── components/             # home/ (Emergency cards, dispatch modal, squad cards) & layout/
│       ├── context/                # AuthContext (JWT session + role state)
│       ├── data/                   # Emergency protocol configs & dispatch presets
│       └── pages/                  # Home, HeroNetwork, MissionControl, MissionDetail,
│                                   # HeroDashboard, OperatorSurveillance, ThreatIntelligence,
│                                   # VanguardLeaderboard, SignalHub, Login, Register
├── DEV_OR_DIE_Abstract_Baxter_Building.pdf
├── PROJECT_ROADMAP.md
└── README.md
```

---

## Quick Start

### 1. Prerequisites
- **Node.js** 18+ or 20+ (LTS) and **npm**
- **MongoDB** (local MongoDB service or MongoDB Atlas connection string)

### 2. Environment Setup

**Backend (`backend/.env`)** — copy `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/baxter_nexus
CLIENT_URL=http://localhost:5180
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
```

**Frontend (`frontend/.env`)** — copy `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files or real credentials to GitHub. `.gitignore` excludes all `.env*` files, `node_modules/`, and `dist/` builds.

### 3. Install & Run Locally

**Start Backend (`http://localhost:5000`):**
```bash
cd backend
npm install
npm run dev
```
The server automatically verifies/seeds the Fantastic Four heroes and demo accounts on startup. Health check: `GET http://localhost:5000/api/health`.

**Start Frontend (`http://localhost:5180`):**
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5180` in your browser.

---

## Seeded Demo Accounts

All seeded demo personas use password **`Password123!`** (and are also available via 1-click Demo Login on `/login`):

| Persona | Username | Email | Role |
| :--- | :--- | :--- | :--- |
| **Commander** | `commander` | `commander@baxter.io` | `commander` |
| **Mister Fantastic** | `fantastic` | `fantastic@baxter.io` | `hero` |
| **Invisible Woman** | `invisible` | `sue@baxter.io` | `hero` |
| **Human Torch** | `torch` | `johnny@baxter.io` | `hero` |
| **The Thing** | `thing` | `ben@baxter.io` | `hero` |
| **Operational Staff** | `operator` | `staff@baxter.io` | `operator` |

---

## REST API Reference

| Module | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | API & MongoDB connection health status |
| **Auth** | `POST /api/auth/register` | Public | Register account (`commander` for first user, `operator` thereafter) |
| **Auth** | `POST /api/auth/login` | Public | Login with email or username and receive JWT |
| **Auth** | `POST /api/auth/demo-login` | Public | Quick persona sign-in (`commander`, `fantastic`, `invisible`, `torch`, `thing`, `operator`) |
| **Auth** | `GET /api/auth/me` | Protected | Get authenticated user profile |
| **Heroes** | `GET /api/heroes` | Protected | List heroes with search, skill, and status filters |
| **Heroes** | `GET /api/heroes/:id` | Protected | Hero dossier + active assignments |
| **Heroes** | `POST /api/heroes` | Commander | Create a new hero operative |
| **Heroes** | `PATCH /api/heroes/:id` | Commander | Update hero stats, skills, or availability status |
| **Heroes** | `POST /api/heroes/:id/unavailability` | Commander | Schedule a recovery/blackout window |
| **Heroes** | `DELETE /api/heroes/:id` | Commander | Remove hero (blocked if active assignments exist) |
| **Missions** | `GET /api/missions` | Protected | List missions (heroes see only their assigned missions) |
| **Missions** | `GET /api/missions/hero/:heroId` | Protected | Missions assigned to a specific hero |
| **Missions** | `GET /api/missions/:id` | Protected | Full mission details, squad contributions, and timeline logs |
| **Missions** | `POST /api/missions` | Commander | Create mission |
| **Missions** | `POST /api/missions/:id/reopen` | Commander | Extend deadline & reopen a `failed` mission for late recovery |
| **Missions** | `PATCH /api/missions/:id/tracking` | Protected | Update mission/hero progress, status, and timeline logs |
| **Missions** | `DELETE /api/missions/:id` | Commander | Delete mission & release linked assignments |
| **Assignments** | `POST /api/assignments/check` | Commander / Operator | Preview schedule conflicts without saving |
| **Assignments** | `POST /api/assignments` | Commander | Deploy hero to mission (runs conflict checks + contribution sync) |
| **Assignments** | `POST /api/assignments/release` | Commander | Release hero from mission & recompute contributions |
| **Assignments** | `POST /api/assignments/recommend-preview` | Commander | Pre-dispatch squad recommendations before mission creation |
| **Assignments** | `GET /api/assignments/recommendations/:missionId` | Commander / Operator | Ranked 0–100 Best-Fit hero recommendations |
| **Dashboard** | `GET /api/dashboard/analytics` | Commander / Operator | Live MongoDB Threat Intelligence metrics |
| **Dashboard** | `GET /api/dashboard/leaderboard` | Protected | Live Vanguard Leaderboard rankings |
| **Dashboard** | `GET /api/dashboard/signals` | Commander / Operator | Signal Hub tactical notifications & deadline alerts |

---

## Verification & Build Checks

```bash
# Run backend unit & engine tests (14 tests)
cd backend
npm test

# Build frontend production bundle
cd frontend
npm run build
```
