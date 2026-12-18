# CampusFind – Campus Lost and Found Management System

CampusFind is a web-based platform that connects students who have lost belongings with students who have found them. Initially targeting a single university campus, the database and API architecture are built to support multiple campuses.

## Technology Stack

- **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Axios, TanStack Query, React Hook Form, Zod, Lucide React, Socket.IO Client, React Loading Skeleton, React Hot Toast
- **Backend:** Node.js, Express.js, PostgreSQL (Neon), Sequelize ORM, Socket.IO, JWT Authentication, bcrypt, Cloudinary, Multer, Zod

## Development Status

- **Phase 1 (Database & Backend Foundation):** Completed — Sequelize + Neon PostgreSQL, 11 models & associations, migrations, seeders, JWT + bcrypt auth, RBAC, security middleware, and integration tests.
- **Phase 2 (Lost & Found Management):** Completed — Cloudinary image upload pipeline (5 MB limit, JPG/JPEG/PNG/WebP), `/api/items`, `/api/categories`, `/api/campuses`, `/api/users/me`, search/filter/pagination, and responsive React + Tailwind CSS feed UI.
- **Phase 3 (Messaging, Claims & Notifications):** Completed — Socket.IO real-time messaging (`/api/conversations`, `/api/messages`), ownership claim submission & manual verification (`/api/claims`), rule-based item matching (`/api/items/:id/matches`), and in-app notifications (`/api/notifications`).
- **Phase 4 (Admin Dashboard):** Completed — Real-time database statistics (`/api/admin/stats`), user suspension/reactivation, category & campus management, moderation reports (`/api/reports`, `/api/admin/reports`), and Admin Dashboard UI.
- **Phase 5 (Final Testing & Deployment):** Completed — Express `trust proxy` & named `rateLimit` hardening, `client/vercel.json` SPA rewrites, and `render.yaml` backend deployment configuration.

## Local Development & Testing

### Backend (`server/`)
```powershell
cd server
npm run db:migrate
npm run db:seed
npm test
npm run dev
```

### Frontend (`client/`)
```powershell
cd client
npm run build
npm run dev
```

## Deployment (Vercel + Render + Neon)

1. **Neon PostgreSQL:** Provision a Neon database and copy the pooled connection string (`?sslmode=require`) into `DATABASE_URL`.
2. **Render (Backend):** Deploy using `render.yaml` (root directory `server`, build `npm install && npm run db:migrate`, start `npm start`, health check `/api/health`) and set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, and Cloudinary environment variables.
3. **Vercel (Frontend):** Deploy `client/` (SPA routing handled by `client/vercel.json`) and set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` to your Render backend URL.
