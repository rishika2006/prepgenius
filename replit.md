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

A full-stack AI-powered study planner for college students.

**Pages:**
- `/` — Dashboard with stats, streak, predicted score, smart recommendations, practice questions
- `/planner` — Study Planner to generate and manage study plans
- `/progress` — Progress Tracker with completion bar and performance prediction

**Features:**
- Study Plan Generator (subject, topic, weakness 1-5, study hours → priority score)
- Progress Tracker (progress bar, completion %, real-time updates)
- Performance Prediction (predicted_score = 50 + (completed/total) * 50)
- Daily Study Streak (calculated from last study date)
- Smart Recommendations (weak subjects sorted by weakness level)
- Question Suggestions (predefined questions by topic/subject)
- Dark Mode Toggle (next-themes)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── prepgenius/         # React + Vite frontend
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

- `study_plan` — study plans (subject, topic, weakness, studyHours, priority, status)
- `streak` — daily study streak tracking (currentStreak, lastStudyDate)

## API Routes (all at `/api`)

- `POST /generate-plan` — create a study plan
- `GET /plans` — list all plans
- `PUT /plans/:id` — update a plan (status, etc.)
- `DELETE /plans/:id` — delete a plan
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
