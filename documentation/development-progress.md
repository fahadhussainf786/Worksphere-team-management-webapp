# Development progress

## Phase 0: project setup

- Created separate `frontend` and `backend` applications in one repository.
- Frontend: Next.js 16.4.6, React 19.3.0, TypeScript 5.9.3, and Tailwind CSS 4.3.3.
- Backend: Laravel 13.43.0, PHP 8.3.36, Composer 2.11.2, and Laravel Sanctum 4.5.0.
- Removed Laravel's optional Blade/Vite demo frontend because Next.js owns the website.
- Removed Laravel Boost after setup and replaced its Claude-specific files with short WorkSphere backend instructions.
- Simplified the Laravel Composer setup and dev commands so backend setup no longer installs or builds a second frontend.
- Added a versioned API health endpoint, a Sanctum-protected current-user route, and a frontend page that displays the health response.
- Manually confirmed `GET /api/v1/health` returns `{"status":"ok","service":"WorkSphere API"}` and the Next.js homepage displays that live response.
- Added a focused PHPUnit test for the health endpoint and a redirect check for the backend root: 2 tests passed, 4 assertions.
- Enabled PHP extensions required by Laravel and MySQL: curl, fileinfo, mbstring, openssl, pdo_mysql, and zip.
- MySQL Server was not installed because its 130 MB installer was downloading at about 60 KB/s. Install it before the first database-backed feature.
- Laravel's generated local `.env` still uses its default SQLite setting; the database file is absent and no migrations have been run. Switch to MySQL before adding database-backed features.
- Git was not installed because its installer was also downloading very slowly. It is useful, but not required to run either app.
- Windows PATH was updated for PHP, Node.js, and Composer. Restart VS Code so its integrated terminal sees the new PATH.
- In PowerShell, use `npm.cmd` because the machine's current script policy blocks `npm.ps1`.
- MySQL Server 8.4.9 is installed and the `worksphere` database has been created.
- Laravel's local `.env` now points to MySQL. The server is currently running as a local process on port 3306; install it as a Windows service from an Administrator terminal for automatic startup.

## What this phase teaches

- Next.js and Laravel are separate apps with separate dependency files.
- Next.js requests data from Laravel over HTTP.
- Laravel returns JSON from an API route.
- The health endpoint checks the API without needing a database.

## Phase 1: workspace overview

- Added a database-free `/api/v1/dashboard` endpoint with initial project, task, and team counts.
- Replaced the setup page with a simple dashboard that reads those values from Laravel.
- Added a feature test for the dashboard response.
- Polished the dashboard into a distinctive board workspace with a dark navigation rail, warm board surface, and colored task stages.
- Added the local `frontend-design` skill guidance for future UI work.
