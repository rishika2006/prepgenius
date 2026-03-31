# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Applications

### PrepGenius – AI Smart Study Planner (`artifacts/prepgenius`)

A full-stack AI-powered study planner for college students with authentication and user-specific data.

**Pages:**
- `/login` — Email-only login (no password)
- `/signup` — Account creation (name + email)
- `/` — Dashboard: stats, streak, predicted score, smart recommendations, practice questions
- `/planner` — Curriculum: create/manage study topics per user
- `/timetable` — Day-wise timetable generator with adaptive priority bumping
- `/progress` — Progress Tracker with completion bar and performance prediction
- `/timer` — Pomodoro Focus Timer (25 min study / 5 min break)

**Features:**
- Email-based authentication (no password), user-specific data isolation
- Study Plan Generator (subject, topic, weakness 1-5, study hours → priority score)
- Day-wise Timetable Generator (distributes hours across days by priority)
- Adaptive Timetable (in-progress topics get priority boost on next day)
- Progress Tracker (progress bar, completion %, real-time updates)
- Performance Prediction (predicted_score = 50 + (completed/total) * 50)
- Daily Study Streak (calculated from last study date)
- Smart Recommendations (incomplete weak subjects sorted by weakness level)
- Question Suggestions (predefined questions by topic/subject)
- Pomodoro Timer (25 min focus + 5 min break, session counter)
- Dark Mode Toggle (next-themes)
- Empty states on all pages

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── lib/sessions.ts      # In-memory session store (token → email)
│   │       ├── middlewares/auth.ts  # Bearer token auth middleware
│   │       └── routes/
│   │           ├── auth.ts          # signup, login, logout, me
│   │           ├── plans.ts         # CRUD for study plans (user-scoped)
│   │           ├── timetable.ts     # Day-wise timetable generation + adaptive
│   │           ├── progress.ts      # predict, streak (user-scoped)
│   │           └── dashboard.ts     # recommendations, questions, summary
│   └── prepgenius/         # React + Vite frontend
│       └── src/
│           ├── contexts/auth.tsx    # AuthProvider + useAuth hook
│           └── pages/
│               ├── login.tsx
│               ├── signup.tsx
│               ├── dashboard.tsx
│               ├── planner.tsx
│               ├── timetable.tsx
│               ├── progress.tsx
│               └── timer.tsx
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

- `users` — accounts (id, name, email, createdAt)
- `study_plan` — user study plans (userEmail, subject, topic, weakness, studyHours, priority, status)
- `timetable_entry` — day-wise schedule (userEmail, dayNumber, subject, topic, allocatedHours, isCompleted, isAdaptiveBump)
- `streak` — daily study streak tracking (currentStreak, lastStudyDate)

## Auth System

- Sessions stored in memory (server-side Map: token → email)
- Token sent as `Authorization: Bearer <token>` header
- Token stored in localStorage on client
- `setAuthTokenGetter` from `api-client-react` wires the token into all API calls

## API Routes (all at `/api`)

**Auth:**
- `POST /signup` — create account, returns `{ token, user }`
- `POST /login` — login with email, returns `{ token, user }`
- `POST /logout` — clear session
- `GET /me` — get current user

**Plans (auth required):**
- `POST /generate-plan` — create a study plan
- `GET /plans` — list user's plans
- `PUT /plans/:id` — update plan status
- `DELETE /plans/:id` — delete plan

**Timetable (auth required):**
- `POST /timetable/generate` — generate day-wise schedule from plans
- `GET /timetable` — get user's timetable
- `PUT /timetable/:id` — mark entry completed (triggers adaptive scoring)
- `DELETE /timetable` — clear timetable

**Progress (auth required):**
- `GET /predict` — performance prediction
- `GET /streak` — current study streak
- `POST /streak` — record study activity
- `GET /recommendations` — smart subject recommendations
- `GET /questions?topic=` — practice questions by topic
- `GET /dashboard/summary` — aggregated dashboard stats

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only `.d.ts` files are emitted during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Key Notes

- Run codegen after OpenAPI spec changes: `pnpm --filter @workspace/api-spec run codegen`
- Push DB schema changes: `pnpm --filter @workspace/db run push`
- Never use `console.log` in server code — use `req.log` or the `logger` singleton from `lib/logger.ts`
