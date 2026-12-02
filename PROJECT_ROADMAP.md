# Baxter Building — Fantastic Force
### NEXUS PROTOCOL: EVERY CRISIS HAS A RESPONSE.
#### Final Full-Stack MERN Architecture, Folder Structure & Implementation Roadmap

---

## 1. Project Overview

**Baxter Building — Fantastic Force** (**Nexus Command Center**) is a full-stack MERN emergency dispatch and superhero resource management platform built around the **Cyberpunk Nexus** command interface. It centralizes metropolitan crisis coordination with strict role-based security, mathematical conflict detection, transparent squad recommendations, skill-weighted multi-hero progression, and deadline accountability.

### Problems Solved
1. **Schedule Double-Booking Prevention (`conflictService.js`):** Automatically detects overlapping mission windows, `resting`/`unavailable` hero states, blackout `unavailabilityWindows`, and `maxConcurrentMissions` caps before any deployment is saved.
2. **Best-Fit Squad Matching (`recommendService.js`):** Evaluates every operative using a transparent **0–100 Fit Score** (`45` Skill Coverage + `25` Power Suitability + `20` Availability + `10` Workload Reserve) with human-readable reasons and pre-dispatch previews.
3. **True Multi-Hero Squad Resolution (`contributionService.js`):** Missions requiring multiple operatives (`requiredTeamSize > 1`) calculate skill-weighted contribution shares (`weightShare`). A single hero completing `100%` of their own tasks advances only their portion of the mission until all required squad slots are filled and resolved.
4. **Deadline Accountability & Late Recovery (`missionExpiryService.js`):** Expired active/planned missions automatically transition to `failed` with Power Level & Tactical Rating penalties for assigned heroes. Commanders can reopen and extend deadlines (`isLateRecovery`) to salvage failed crises with reduced recovery rewards.
5. **Strict Role Isolation & Real Telemetry (`analyticsService.js`):** Separates `commander`, `hero`, and `operator` views across dedicated portals while computing all analytics directly from live MongoDB data.

---

## 2. Technology Stack

- **Frontend (`frontend/`):** React 18, Vite 6, Tailwind CSS 3.4, React Router DOM 6, Framer Motion, Lenis Smooth Scroll, Lucide React, Simplex Noise.
- **Backend (`backend/`):** Node.js LTS, Express.js 4, MongoDB + Mongoose ODM 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Zod validation, Helmet, CORS.
- **Testing & Verification:** Node.js native test runner (`node --test` + `node:assert/strict`) for backend unit & engine tests; Vite production bundling (`vite build`) for frontend verification.

---

## 3. System Architecture

```mermaid
flowchart LR
    U["User Browser (React + Vite :5180)"] -->|"HTTP / JSON + JWT Bearer"| E["Express.js REST API (:5000)"]
    E -->|"Helmet + CORS + Auth + RBAC"| C["Controllers"]
    C -->|"Business Engines"| S["Services: Conflict, Recommend, Contribution, Expiry, Analytics"]
    C -->|"Mongoose ODM"| M[("MongoDB Database")]
    S --> M
```

### Multi-Hero Assignment, Conflict & Expiry Flow

```mermaid
sequenceDiagram
    participant CMD as Commander UI
    participant API as Express API & RBAC
    participant CONF as Conflict & Expiry Sync
    participant CONT as Contribution Engine
    participant DB as MongoDB

    CMD->>API: POST /api/assignments (heroId, missionId, JWT)
    API->>CONF: syncExpiredMissions() & syncExpiredHeroRecoveries()
    API->>CONF: checkHeroConflicts(hero, mission)
    alt Conflict Found (Resting / Blackout / Overlapping Mission)
        CONF-->>API: Conflict reasons + conflicting mission details
        API-->>CMD: 409 Conflict
    else Clear to Deploy
        API->>DB: Save Assignment & set Hero on_mission (if active)
        API->>CONT: syncMissionContributions(missionId)
        CONT->>DB: Recompute skill weights & combined progress
        API-->>CMD: 201 Created + Updated Mission Roster
    end
```

---

## 4. Implemented Project Structure

```text
.
├── .gitignore                                # Ignores node_modules, .env*, dist, logs, caches
├── README.md                                 # Setup guide, demo accounts, API reference & tests
├── PROJECT_ROADMAP.md                        # Architecture & completed implementation roadmap
├── DEV_OR_DIE_Abstract_Baxter_Building.pdf   # Project abstract documentation
│
├── backend/
│   ├── .env.example                          # Template env config (PORT, MONGO_URI, CLIENT_URL, JWT_*)
│   ├── package.json                          # Express, Mongoose, Zod, JWT, bcryptjs, Helmet, CORS
│   └── src/
│       ├── server.js                         # MongoDB startup, seeding & 60s expiry/recovery sync loop
│       ├── app.js                            # Express middleware, health check & mounted API routes
│       ├── config/
│       │   ├── db.js                         # Mongoose connection & status helper
│       │   └── env.js                        # Zod startup environment validation
│       ├── models/
│       │   ├── User.js                       # commander | operator | hero accounts (+ linked heroId)
│       │   ├── Hero.js                       # Skills, powerLevel, rating, availability & recovery windows
│       │   ├── Mission.js                    # Statuses (planned/active/completed/aborted/failed), heroContributions, logs
│       │   └── Assignment.js                 # Links Hero <-> Mission with indexed active lookups
│       ├── middleware/
│       │   ├── authMiddleware.js             # Verifies JWT Bearer token & attaches req.user
│       │   ├── roleMiddleware.js             # Enforces RBAC role allowlists
│       │   └── errorHandler.js               # 404 & central JSON error responses
│       ├── services/
│       │   ├── conflictService.js            # Overlap checks, blackout windows & expired recovery reconciliation
│       │   ├── recommendService.js           # 0-100 Best-Fit ranking & squad-fit reason strings
│       │   ├── contributionService.js        # Skill-weighted progress sharing & requiredTeamSize gate
│       │   ├── missionExpiryService.js       # Deadline expiry failure + power/rating penalty & late recovery rewards
│       │   └── analyticsService.js           # Live MongoDB aggregations (Threat Intel, Leaderboard, Signals)
│       ├── controllers/
│       │   ├── authController.js             # Register, login, demo-login, seed-users, me, logout
│       │   ├── heroController.js             # Hero CRUD, seeding, duty/rest transitions, unavailability windows
│       │   ├── missionController.js          # Mission CRUD, hero-scoped queries, reopen failed & tracking updates
│       │   └── assignmentController.js       # Conflict preview, deploy, release & squad recommend previews
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── heroRoutes.js
│       │   ├── missionRoutes.js
│       │   ├── assignmentRoutes.js
│       │   └── dashboardRoutes.js
│       ├── validators/
│       │   └── authValidator.js              # Zod validation for login & registration
│       └── tests/
│           ├── auth.test.js                  # Auth validator & RBAC roleMiddleware tests
│           └── dispatchEngine.test.js        # Conflict, Best-Fit, multi-hero weights & penalty/reward tests
│
└── frontend/
    ├── .env.example                          # VITE_API_URL=http://localhost:5000/api
    ├── index.html                            # HTML shell with custom /favicon.svg & fonts
    ├── package.json                          # React 18, Vite 6, Tailwind, Framer Motion, Lenis, Lucide
    ├── vite.config.js                        # Port 5180 dev server & /api proxy
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/
    │   ├── favicon.svg                       # Custom Baxter Building tower SVG browser icon
    │   ├── images/
    │   │   ├── hero-squad-widescreen.jpg
    │   │   └── heroes/                       # Standalone hero dossier portraits (4 Fantastic Four members)
    │   └── videos/
    │       └── hero-action-widescreen.mp4
    └── src/
        ├── main.jsx
        ├── App.jsx                           # Router & role-protected routes + Lenis smooth scrolling
        ├── index.css
        ├── api/                              # apiClient.js + auth, hero, mission, assignment, dashboard APIs
        ├── context/
        │   └── AuthContext.jsx               # Persistent JWT auth context & role helpers
        ├── data/
        │   └── emergencies.js                # 5 crisis protocols, threat/priority/squad/sector presets
        ├── components/
        │   ├── layout/                       # Navbar, CommandShell, CommandFooter, ProtectedRoute
        │   └── home/                         # HeroActionBackground, SkylineBackdrop, EmergencyCards,
        │                                     # ElementalAura, EmergencyBriefing, HeroSquadCards, TacticalDispatchModal
        └── pages/
            ├── HomePage.jsx                  # Emergency launchpad & Fantastic Four squad cards
            ├── LoginPage.jsx                 # Standard login + 1-click Demo Persona cards
            ├── RegisterPage.jsx              # Account registration
            ├── HeroDashboardPage.jsx         # Hero-only allotted operations & personal progress controls
            ├── OperatorSurveillancePage.jsx  # Operator live surveillance view
            ├── HeroNetworkPage.jsx           # Hero roster, stats, duty clearance & rest windows
            ├── MissionControlPage.jsx        # 2-column split Mission Control board + collapsible archive deck
            ├── MissionDetailPage.jsx         # Squad Sync Engine, conflict alerts, multi-hero progress & reopen flow
            ├── ThreatIntelligencePage.jsx    # Live operational telemetry & threat breakdowns
            ├── VanguardLeaderboardPage.jsx   # Hero rankings by rating, completions & power level
            └── SignalHubPage.jsx             # Live alerts, upcoming deadlines & expiry notifications
```

---

## 5. Database Models Summary

1. **`User`:** `name`, `username`, `email`, `passwordHash` (`select: false`), `role` (`commander | operator | hero`), `heroId` (`ObjectId` ref to `Hero`).
2. **`Hero`:** `codename`, `realName`, `divisionRole`, `powerLevel` (`1–100`), `rating` (`10–100`), `skills` (`[{ name, level }]`), `availabilityStatus` (`available | on_mission | resting | unavailable`), `unavailabilityWindows`, `maxConcurrentMissions`, `missionsCompleted`, `missionsFailed`, `bio`.
3. **`Mission`:** `title`, `codename`, `description`, `category` (`fire | flood | attack | medical | tech | other`), `threatLevel` (`low | moderate | high | omega`), `priority` (`routine | urgent | critical`), `status` (`planned | active | completed | aborted | failed`), `progress` (`0–100`), `startTime`, `endTime`, `originalEndTime`, `isLateRecovery`, `location`, `requiredSkills`, `minPowerLevel`, `requiredTeamSize`, `heroContributions` (`[{ heroId, codename, skillFocus, weightShare, progress, lastUpdatedAt }]`), `timelineLogs`.
4. **`Assignment`:** Indexed `(heroId, status)` and `(missionId, status)` links with `roleInMission` and `status` (`active | released | completed | failed`).

---

## 6. Completed Delivery Milestones

- [x] **Stage 1 — Nexus Command Center Homepage:** 5 interactive crisis protocols, dual-buffer background media, responsive Navigation shell, and custom SVG browser favicon.
- [x] **Module 0 — Backend & Frontend Scaffolding:** Express + MongoDB + Vite setup with Zod startup env validation and `/api/health` readiness endpoint.
- [x] **Module 1 — Authentication & 3-Role RBAC:** JWT auth, `bcryptjs` hashing, `commander` / `hero` / `operator` isolation, seeded personas, and 1-click Demo Login.
- [x] **Module 2 — Hero Network & Availability Management:** Hero CRUD, skill matrices, duty clearance, scheduled recovery blackout windows, and automatic expiry reconciliation.
- [x] **Module 3 — Mission Control & Multi-Hero Tracking:** Split 2-column Mission Control board, collapsible completed archive deck, skill-weighted `heroContributions`, and `requiredTeamSize` completion gating.
- [x] **Module 4 — Conflict Detection Engine:** Mathematical interval overlap detection (`A_start < B_end && A_end > B_start`), resting guards, capacity enforcement, and conflict preview endpoints.
- [x] **Module 5 — Squad Sync Recommendation Engine:** Weighted 0–100 Best-Fit hero scoring before and after mission deployment.
- [x] **Module 6 — Threat Intelligence, Leaderboard & Signal Hub:** Real-time MongoDB aggregation analytics and operator surveillance hub.
- [x] **Module 7 — Deadline Expiry & Late Recovery:** Automated overdue mission failure, Power/Rating penalties, and Commander `Reopen & Extend Window` recovery workflow.
- [x] **Module 8 — Automated Verification & Repository Cleanup:** 14/14 passing unit/engine tests (`npm test`), clean Vite production build (`npm run build`), dead code removal, and production `.gitignore` hygiene.
