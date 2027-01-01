# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

Job application tracker. Only `server/` exists so far; `client/` is an empty placeholder. The README is a stub. All commands below run from `server/`.

## Commands

```bash
npm run dev     # tsx watch src/index.ts (no build step)
npm run build   # tsc -> dist/
npm start       # NODE_ENV=production node dist/index.js (run build first)
npx tsc --noEmit   # type-check only
```

There is no test runner or linter configured (`npm test` is a placeholder that fails).

Required env vars (see `server/.env.example`): `MONGODB_URI`, `JWT_SECRET`, optional `PORT` (default 3001). `src/index.ts` exits with code 1 at startup if the first two are missing.

## Architecture

Express 5 + TypeScript + Mongoose 9 + Zod 4, ESM (`"type": "module"`, `module: nodenext`).

- **Imports need the `.js` extension** even though the files are `.ts` (e.g. `import x from "./db.js"`). Omitting it breaks under nodenext.
- `src/index.ts` top-level-awaits `connectDB()` before `app.listen`. Middleware order matters: `express.json()` -> routers -> `errorHandler` (must stay last to catch route errors).
- **Auth**: `/api/auth/*` is public (register, login, `/me` applies `requireAuth` itself). `/api/applications` is mounted with `requireAuth` in `index.ts`, so every route under it is protected. `requireAuth` ([middleware/auth.ts](server/src/middleware/auth.ts)) verifies the Bearer JWT and puts the user id in `res.locals.userId`. Routes read the user from there, never from the request body.
- **Ownership scoping**: every application query filters by `userId: res.locals.userId` (`findOne`, `findOneAndDelete`, `find`). Keep this on any new route, and return 404 (not 403) for other users' documents.
- **Two validation layers**: Zod schemas in the route files validate and strip unknown keys from `req.body` (so clients can't set `userId`, `statusHistory`, etc.); Mongoose schemas in `models/` then enforce types/enums. `STATUSES` and `SOURCES` are exported from `models/Application.ts` and reused by the Zod schema to stay in sync.
- **Status history**: `POST /` seeds `statusHistory` with `[{ to: status }]`. Any future status-change route should append `{ from, to }` entries.
- **Errors**: routes send expected failures themselves (`return res.status(4xx).json({ error })`). Unexpected ones (thrown, or rejected async handlers, which Express 5 forwards automatically) reach `middleware/errorHandler.ts`, which maps Mongoose `ValidationError`/`CastError` to 400 and duplicate key (`code 11000`) to 409, and returns a generic 500 otherwise. The handler must keep its 4-parameter signature or Express won't treat it as an error handler.
- Dates in request bodies (`appliedOn`) are accepted only as ISO strings; `null`/`0` are rejected on purpose (`z.coerce.date()` would save them as 1970).

## How to work with me
- I'm React developer learning Node. Explain key decisions briefly.
- Don't write code until I approve the plan.