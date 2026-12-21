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
- **Phase 6 (Post Engagement):** Completed — Per-post likes, unique view counts, room-scoped Socket.IO updates, and admin engagement statistics for `/api/posts` and `/api/items`.

## Local Development & Testing

### Backend (`server/`)
```powershell
cd server
npm run db:migrate
npm run db:seed
npm test
npm run dev
```

`npm run db:seed` is intended for a local development database. Set `SEED_ADMIN_EMAIL`,
`SEED_ADMIN_PASSWORD`, and `SEED_SAMPLE_USERS_PASSWORD` in the ignored `server/.env` file
before seeding. Use unique, strong passwords and never commit them. Sample users and sample
content are seeded only when `NODE_ENV=development`; provision a production administrator
through a deliberate one-time process using unique credentials.

### Frontend (`client/`)
```powershell
cd client
npm run build
npm run dev
```

## Deployment (Vercel + Render + Neon)

1. **Neon PostgreSQL:** Provision a Neon database and copy the pooled connection string (`?sslmode=verify-full`) into `DATABASE_URL`. Set `DATABASE_URL_UNPOOLED` to the direct connection string for running migrations.
2. **Render (Backend):** Deploy using `render.yaml` (root directory `server`, build `npm install && npm run db:migrate`, start `npm start`, health check `/api/health`) and set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, and Cloudinary environment variables.
3. **Vercel (Frontend):** Deploy `client/` and set `VITE_API_BASE_URL`, `VITE_SOCKET_URL`, and `VITE_SITE_URL`.

### SEO and Search Indexing

- Set `SITE_URL` to the canonical HTTPS frontend origin on Render and Vercel. Set `API_BASE_URL` on Vercel to the Render API origin ending in `/api`. Set `VITE_SITE_URL` on Vercel so client-side canonical and social metadata use the same origin.
- Likes are unique per authenticated user and post. Detail-page views are counted once per authenticated user, or once per anonymous browser session cookie every 24 hours; view cookies are HTTP-only and no IP addresses are stored.
- Vercel serves `/robots.txt` and `/sitemap.xml`; sitemap item URLs are read from `/api/seo/items` and include only open reports. Sitemap output switches to an index with 1,000-item child files as the report count grows.
- To enable IndexNow, configure the same `INDEXNOW_KEY` on Render and Vercel. Vercel serves the verification file at `/<INDEXNOW_KEY>.txt`, and item create/update/status/delete events notify IndexNow. Omitting the key disables notifications.
- Run `npm run seo:audit -- --origin https://your-domain.example` from `client/` after deployment. It checks raw HTTP route status, initial HTML metadata and headings, robots rules, and sitemap availability.

#### Post-deploy checklist

1. Verify the canonical HTTPS domain and sitemap in Google Search Console; inspect representative public URLs and request indexing where appropriate.
2. Add the site and submit `/sitemap.xml` in Bing Webmaster Tools; confirm IndexNow key verification and URL submission status.
3. Validate representative structured data with Google's Rich Results Test and Schema Markup Validator. Only supported, truthful page types should be eligible for rich results.
4. Run mobile and desktop PageSpeed Insights for the homepage, listing pages, and item details; review Core Web Vitals and fix field-data issues.
5. Confirm private pages/API endpoints return `X-Robots-Tag: noindex, nofollow`; check `robots.txt`, canonical URLs, redirect chains, and genuine 404 responses.

#### Rendering limitation

The current frontend is a Vite client-rendered SPA deployed as static assets. This implementation adds route-aware metadata after hydration, but Vercel's SPA rewrite still returns the same shell for every route. It does not prerender complete public page content, cannot return a route-specific 404, and cannot guarantee that all crawlers see item content in the initial response. A production SSR/SSG migration (or deploy-time prerendering with a reliable content refresh strategy) is still required to meet those requirements.
