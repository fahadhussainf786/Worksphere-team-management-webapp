# Development progress

Learning log for WorkSphere: what was built, what was learned, problems hit,
and decisions made.

---

## Phase 0 - Setup

### Built

- Two independent applications: `backend/` (Laravel) and `frontend/` (Next.js).
- MySQL databases: `worksphere` (dev) and `worksphere_test` (tests).
- Backend health endpoint: `GET /api/v1/health`.
- CORS configured so the Next.js dev server may call the API.
- Frontend home page calls the health endpoint and shows the result.
- Root `README.md` with the run instructions.

### Learned

_(fill in as you go - this section is for you, not the agent)_

- Laravel vs FastAPI mapping:
  - `routes/api.php` ~ FastAPI `APIRouter`
  - `Controller` ~ FastAPI path operation function
  - `Form Request` ~ Pydantic model + dependency (validation)
  - `API Resource` ~ Pydantic response model / serializer
  - `Policy` ~ a custom FastAPI dependency that raises 403
  - `Middleware` ~ FastAPI middleware or dependencies
  - `Eloquent` ~ SQLAlchemy ORM
  - `Migration` ~ Alembic revision
  - `Seeder` / `Factory` ~ fixtures

### Problems encountered

- MySQL root account requires a password; created the databases manually.

### Decisions made

See `documentation/architecture-decisions.md`.

## Current implementation status

The project has moved beyond the original Phase 0 note. The current code contains
an early Phase 4 board workflow plus small MVP slices of Phases 5-7:

- Phase 5: task comments, workspace activity, and notifications API.
- Phase 6: protected Super Admin metrics endpoint.
- Phase 7: Free/Pro plans, workspace subscriptions, and project limits.

These are intentionally small learning slices. Full invitations, files, calendar,
billing provider integration, and the remaining acceptance criteria are still open.
