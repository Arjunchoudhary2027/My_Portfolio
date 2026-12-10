# MERN Developer Portfolio

A full-stack portfolio with a public site and a secure admin dashboard.
React + Vite + Tailwind + Framer Motion on the front, Node + Express + MongoDB on the back.

> **Status:** written but **not yet run or tested**. The build environment had no network access,
> so `npm install`, `vite build` and the API were not executed. Expect to fix small issues on first
> run. Server files pass `node --check`; nothing else has been verified.

## What is included

Public site: hero (typing roles, availability badge, portrait, code card), about with counters, skills,
projects (filters, detail pages), experience (falls back to projects when empty), education and
certifications (preview and verify), GitHub and manual coding profiles, services, work process,
testimonials, blog (Markdown, search, categories, reading time, sharing), contact form, dark/light
theme, Ctrl+K search, scroll progress, back to top, 404 page, SEO tags, first-party visit analytics.

Admin (`/admin`): JWT login in an HTTP-only cookie, lockout after repeated failures, roles
(admin/editor), dashboard, analytics charts, CRUD for projects, skills, experience, education,
certifications, blog, testimonials, services and social links, profile, resume, SEO, website
settings, messages (read/unread/delete), subscribers with CSV export and newsletter, password change.

## Setup

Requirements: Node 18+, a MongoDB database (local or Atlas).

```bash
# 1. API
cd server
cp .env.example .env        # fill in MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, SMTP_*
npm install
npm run seed                # creates the admin, empty profile, skills and services from your spec
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173 (proxies /api to :5000)
```

Sign in at `/admin/login`, then fill in **Profile** first. Skill levels are seeded at a neutral 50:
adjust them honestly in **Skills**. Nothing else is pre-filled: no fake projects, posts or reviews.

## Environment variables

See `server/.env.example` and `client/.env.example`. Generate `JWT_SECRET` with
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
For Gmail SMTP use an App Password. Without SMTP, contact messages are still saved in MongoDB.

## API overview

Public: `GET /api/public/portfolio`, `/api/projects[/:slug]`, `/api/blog[/:slug]`, `/api/search?q=`,
`/api/public/github`, `POST /api/contact`, `POST /api/subscribers`, `POST /api/analytics/track`,
`GET /sitemap.xml`, `/robots.txt`.
Auth: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/password`.
Admin (cookie required, `X-Requested-With: XMLHttpRequest`): `/api/admin/{projects,skills,experience,education,certifications,blog,testimonials,services,social-links}` (GET, POST, PUT/:id, DELETE/:id), `/api/admin/{profile,settings}` (GET, PUT), `/api/admin/contacts`, `/api/admin/subscribers`, `/api/admin/upload?type=image|resume`, `/api/admin/analytics`, `/api/admin/dashboard`.
Responses: `{ success, message?, data, meta? }`; errors: `{ success: false, message, errors? }`.

## Deployment

1. **MongoDB Atlas:** create a free cluster, a database user, allow Render's outbound IPs (or 0.0.0.0/0), copy the connection string.
2. **Render (API):** new Web Service from the GitHub repo, root `server`, build `npm install`, start `npm start`.
   Set every variable from `.env.example`. Set `NODE_ENV=production`, `CLIENT_URL=https://your-site.vercel.app`.
   After the first deploy, run `npm run seed` once from the Render shell (or locally against the Atlas URI).
3. **Cloudinary:** add the three `CLOUDINARY_*` variables. Render's disk is not persistent, so without Cloudinary uploads vanish on redeploy.
   New Cloudinary accounts may block PDF delivery: enable it under Settings > Security for the resume.
4. **Vercel (frontend):** import the repo, root `client`, framework Vite. Edit `client/vercel.json` and replace
   `YOUR-RENDER-SERVICE` with your Render hostname. The rewrites keep `/api` same-origin so the login cookie works in all browsers.
5. In **Admin > SEO settings** set the site URL, then submit `https://your-site/sitemap.xml` to Google Search Console.

## Known limits

- Meta tags are set client-side. Some social crawlers do not run JavaScript, so link previews may show defaults. Pre-rendering or an SSR layer would fix that.
- GitHub contribution calendar needs a `GITHUB_TOKEN` on the server; without it the profile stats and repositories still show.
- Not implemented from the optional list: Socket.io, multi-language, custom cursor, PWA service worker (manifest only).
