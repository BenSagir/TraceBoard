# TraceBoard

A small kanban board for a team: color-coded columns with drag-and-drop cards, per-card comment threads, `@mentions` restricted to board members, and a mention feed showing recent mentions of the logged-in user.

**Stack:** Node 20+, NestJS + Prisma + PostgreSQL (API), React + Vite + Tailwind (web), npm workspaces monorepo. Frontend uses **Vite** (not Next.js) — this is a client-rendered SPA behind a REST API, so SSR/routing conventions wouldn't add value here.

## Setup

1. Clone the repo and `cd TraceBoard`.
2. `cp apps/api/.env.example apps/api/.env` and `cp apps/web/.env.example apps/web/.env` (defaults work as-is for local dev).
3. `docker compose up -d` — starts PostgreSQL on port 5432.
4. `npm install` — installs all workspaces from the root.
5. `npm run db:migrate` — applies the Prisma migration.
6. `npm run db:seed` — creates 2 demo users, 1 board, and sample cards/comments.
7. `npm run dev` — starts the API (port 3001) and web app (port 5173) together.
8. Open [http://localhost:5173](http://localhost:5173).

## Demo logins

Password for both: **password123**

| Email | Notes |
| --- | --- |
| `alice@example.com` | Has an existing mention from Bob in her feed |
| `bob@example.com` | Empty mention feed (no one has mentioned him yet) — log in as each to see both states |

## Running tests

```
npm run db:seed              # tests assume seed data is present
npm test                     # mention-parser unit tests
npm run test:e2e --workspace=apps/api   # auth + mention-validation e2e specs
```

The e2e suite posts real comments and reorders cards against the dev database — re-run `npm run db:seed` afterward to reset demo data.

## Notes on scope

- Cards support full drag-and-drop: reorder within a column, or drag across columns to move them. Works via mouse or keyboard (pick up with Space, move with arrow keys, drop with Space) for accessibility.
- Each column gets a distinct color accent (by position) so the board is easier to scan at a glance.
- An invalid `@mention` rejects the whole comment with a 400 and a message listing the unknown handle(s), rather than partially saving. See `SUBMISSION.md` for the full rationale and remaining tradeoffs.
