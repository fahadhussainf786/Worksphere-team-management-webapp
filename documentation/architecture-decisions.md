# Architecture decisions

Each entry: the decision, why, and the migration impact if it changes later.

---

## ADR-001 - Separate frontend and backend applications

**Decision:** `backend/` (Laravel) and `frontend/` (Next.js) are two separate
applications that talk over HTTP, in one folder for convenience.

**Why:** The spec requires each to run independently with its own dependencies,
environment, tests and deployment. Keeping them separate also makes the
frontend/backend boundary explicit, which is the point of the learning goal.

**Impact if changed:** Merging them would move API code into Next.js route
handlers, which the spec forbids.

---

## ADR-002 - Authentication topology (to confirm in Phase 2)

**Proposed:** Sanctum first-party SPA cookie auth, running both apps on
`localhost` in development (ports 3000 and 8000). Production would put the API
on an `api.` subdomain of the same registrable domain so cookies are same-site.

**Why:** The spec says to prefer secure cookie auth and never store long-lived
tokens in `localStorage`.

**Impact if changed:** If the API ends up on a different site entirely, Sanctum
token auth with short-lived tokens and refresh handling would be needed, which
is more work and more attack surface.

---

## ADR-003 - Fixed system roles first, custom roles later

**Decision:** Roles are fixed: `owner`, `admin`, `project_manager`, `member`,
`client`, plus a separate platform-level `super_admin` flag on the user.

**Why:** The spec says start with fixed roles plus explicit permissions;
configurable custom roles are a Professional-plan feature for later.

**Impact if changed:** Adding custom roles later means a roles/permissions
table instead of an enum column on `workspace_members`.

---

## ADR-004 - Single database with workspace scoping (not database-per-tenant)

**Decision:** One MySQL database; every workspace-owned row carries
`workspace_id` and every query is scoped through the authenticated membership.

**Why:** Simplest correct option at this scale, and it is what the spec's
schema table describes.

**Impact if changed:** Sharding per tenant would be a very large change;
the `workspace_id` column makes that path possible later.

---

## ADR-005 - Private file storage, local in dev, S3-compatible in prod

**Decision:** Laravel's `local` disk under `storage/app/private` in
development; an S3-compatible disk in production. Downloads go through
authorized controller endpoints or short-lived signed URLs.

**Why:** Spec requirement - never expose private paths or public URLs.

**Impact if changed:** None now; storage is abstracted behind Laravel's
filesystem disks.
