# WorkSphere

Multi-tenant SaaS project & task management platform.

A learning project: Laravel backend API + Next.js frontend.

- Specification: `WorkSphere_Project_Requirements.pdf`
- Progress log: `documentation/development-progress.md`
- Decisions: `documentation/architecture-decisions.md`

## Layout

```
backend/    Laravel 12 REST API (PHP 8.3, MySQL)
frontend/   Next.js App Router + TypeScript + Tailwind
documentation/
```

Each app is independently runnable and has its own dependencies, environment
file, tests and dev server.

## Running locally

Terminal 1 - backend API on http://localhost:8000

```
cd backend
php artisan serve
```

Terminal 2 - frontend on http://localhost:3000

```
cd frontend
npm run dev
```

Health check: http://localhost:8000/api/v1/health

## Current phase

Phase 5-7 MVP slices are now present: comments/activity/notifications,
Super Admin metrics, and simple workspace plans/subscriptions. Full completion
still requires the remaining roadmap features and acceptance tests.
