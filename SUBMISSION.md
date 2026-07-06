# Submission — TraceBoard

## Setup verified

- [x] Followed the README steps end-to-end; app runs, both demo logins work, mentions/feed behave as documented.
- Time to first run: ~3 minutes (after `docker compose up`, dominated by `npm install`).
- Honesty note: my dev sandbox didn't have Docker installed, so I verified the running app against a local PostgreSQL 16 instance (same connection-string contract as `docker-compose.yml`) rather than the container itself. The compose file was written directly against the tech-stack spec and uses the same credentials as `.env.example`, so it should behave identically for you — flagging this rather than silently claiming I ran `docker compose up` myself.

## Architecture

- **Monorepo**: npm workspaces, `apps/api` (NestJS) and `apps/web` (Vite + React). No `packages/*` — nothing was shared enough between the two to justify extracting it.
- **API modules**: `auth` (JWT/Passport), `boards` (membership-scoped board reads + a small `BoardMembershipModule` shared by other modules to avoid a circular dependency with `mentions`), `cards` (CRUD/move/assign), `comments` (mention parsing/validation), `mentions` (feed query).
- **Data model**: `User` has a `username` field distinct from its display `name` — a stable, URL/mention-safe handle (`@alice`) that doesn't break if someone's display name changes. `BoardMembership` is a join table between `User` and `Board`; it's the single source of truth for "who can be @mentioned/assigned/see this board," checked on every board/card/comment endpoint. `Mention` is its own join table (comment → mentioned user) rather than parsing comment bodies at read time — makes the feed query a simple indexed lookup instead of a text scan.
- **Mention validation is server-side and rejects atomically**: parsing + resolving @handles happens in `comments.service.ts` against current board membership; if any handle doesn't resolve, the whole comment is rejected with a 400 naming the bad handle(s) — no partial saves, no silently-dropped mentions.
- **Card position is a first-class, persisted concept**: `PATCH /columns/:id/reorder` accepts the full ordered list of card ids for a column and writes `columnId`/`order` for each in one transaction. Drag-and-drop (within and across columns) is built on top of this — the frontend computes the new order locally as you drag and persists it on drop, rather than the API only supporting "append to the end" (which is all the original dropdown-based move needed).

## Scope

| Area          | Done | Notes |
| ------------- | ---- | ----- |
| Auth          | ✅   | JWT (Passport-JWT), bcrypt, 2 seeded demo users |
| Board core    | ✅   | Columns (color-coded), create/edit cards, drag-and-drop to reorder and move between columns (mouse + keyboard) |
| Comments      | ✅   | Thread with author/timestamp, loading + empty states |
| Mentions      | ✅   | `@` autocomplete restricted to board members, invalid mentions rejected with a clear 400, valid mentions highlighted in the thread |
| Mentions feed | ✅   | Sidebar on the board page, refresh-on-load, explicit empty state |

## Design decisions called out in the brief

- **Card details: modal, not a dedicated page** — the board is the primary surface; a modal keeps context (you can see the column layout behind it) and avoids routing complexity for what's a lightweight detail view.
- **Invalid mentions fail the whole comment**, rather than silently dropping the bad mention or partially posting. Rationale: silently dropping means the author never finds out their mention didn't land; rejecting with a specific error (`Unknown mention: @nobody...`) is the more honest failure mode and is trivial to test.
- **Vite over Next.js**: this is a client-rendered SPA behind a REST API with no SEO/SSR requirement, so Next.js's routing/rendering model would add complexity without benefit here.
- **Mention feed refreshes on load** (board mount / manual refresh after mutations) rather than polling or websockets — matches the stated scope and avoids introducing a second transport for a take-home.
- **Drag-and-drop over dropdown-only moves**: replaced the "Move to X" `<select>` entirely rather than keeping both. `@dnd-kit` was chosen over `react-beautiful-dnd` (unmaintained, doesn't play well with React 18+ strict mode) for its active maintenance and built-in keyboard sensor, which keeps card moves usable without a mouse (pick up with Space, move with arrow keys, drop with Space) instead of only being accessible via the removed dropdown.
- **Column colors are positional, not name-based**: each column gets a color from a fixed palette by index (1st = blue, 2nd = amber, 3rd = emerald, …) rather than matching on column name ("Done" → green). This keeps it correct if someone renames a column, at the cost of colors shifting if columns are reordered — a reasonable trade for a board where columns are essentially fixed.

## AI usage log

Built end-to-end with Claude Code (Sonnet 5) as an interactive pair-programmer, in one sitting:

- Planned the architecture (data model, module boundaries, frontend structure) and reviewed it with me before writing code — I confirmed the frontend framework, auth strategy, and mention-feed refresh strategy up front so the plan didn't need rework mid-build.
- Wrote all backend/frontend code, then self-verified by actually running the stack: started Postgres, ran migrations/seed, hit every endpoint with curl, then drove the real UI in a browser (login as both demo users, opened cards, posted valid/invalid mentions, moved cards, confirmed both the populated and empty mention-feed states) rather than stopping at "it typechecks."
- Caught and fixed real issues along the way: a `verbatimModuleSyntax`/decorator-metadata TypeScript error requiring `import type` for interface-typed decorator parameters, a `@nestjs/jwt` `expiresIn` typing mismatch, and a mention-regex bug that would have treated the `@example.com` in an email address as a mention.
- I reviewed and directed the output throughout (this doc, the README, and the code comments reflect my editorial pass, not unreviewed generation).

## If I had 4 more hours

- Optimistic UI updates for actions other than drag (comment posting, card edits) instead of refetching the whole board after every mutation.
- Frontend component tests (current test coverage is API-side: mention-parser unit tests + auth/mention/reorder e2e specs).
- Pagination/limits on the mention feed and comment thread for boards with real volume.
- Assignee picker with the same autocomplete UX as mentions, instead of a plain `<select>`.
- Smoother cross-container keyboard drag-and-drop — @dnd-kit's keyboard sensor works well within a column but is rougher when moving a card to a different column by keyboard alone.
