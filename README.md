# WorkSphere

WorkSphere is a learning-focused project and team management application.

## Apps

- `frontend` is the Next.js, React, and TypeScript website.
- `backend` is the Laravel REST API.

The frontend displays pages. The backend owns validation, business rules, permissions, and data.

Laravel is API-only; its generated Blade/Vite demo was removed to avoid maintaining two frontends.
VS Code hides dependency and build folders so the app code is easier to browse.

## Local setup

Copy `frontend/.env.example` to `frontend/.env.local` if you need to change the API URL.

Start the backend in one terminal:

```powershell
cd backend
php artisan serve
```

Start the frontend in another terminal:

```powershell
cd frontend
npm.cmd run dev
```

Open `http://localhost:3000`. The first workspace dashboard loads its summary from the Laravel API.

MySQL is configured locally for the upcoming database-backed features. The health endpoint remains database-independent.
