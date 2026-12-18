# WorkSphere

Multi-tenant SaaS project & task management platform.

Laravel REST API backend with a Next.js frontend. Open the landing page and
choose **Explore live project** to look around a sample workspace — no signup
needed.

- Specification: `WorkSphere_Project_Requirements.pdf`
- Progress log: `documentation/development-progress.md`
- Decisions: `documentation/architecture-decisions.md`

## Features

- Multi-tenant workspaces with roles and invitations
- Project boards with workflow columns, priorities, due dates and assignees
- Comments, activity feed and notifications
- Workspace dashboard with project and task stats
- Free and Pro workspace plans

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

To create or reset the sample workspace behind **Explore live project**:

```
cd backend
php artisan db:seed --class=DemoWorkspaceSeeder
```
