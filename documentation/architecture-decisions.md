# Architecture decisions

## Separate frontend and backend

Keep Next.js in `frontend` and Laravel in `backend`. Next.js presents the user interface; Laravel owns validation, permissions, business rules, and persistence.

## Versioned REST API

Place application endpoints under `/api/v1`. The initial `/api/v1/health` endpoint only reports whether Laravel is responding.

## Database

MySQL 8.4 is the required application database. The local `worksphere` database is now configured on `127.0.0.1:3306`.

## Local health check

The setup page asks Laravel for its health response from the Next.js server. This avoids adding cross-origin browser configuration just for the initial setup check. Normal browser API calls will need deliberate CORS and Sanctum cookie configuration in the authentication phase.

## First vertical slice

The first dashboard overview is intentionally database-free. It proves the frontend-to-backend flow before MySQL is required; later slices will replace its placeholder counts with persisted workspace data.
