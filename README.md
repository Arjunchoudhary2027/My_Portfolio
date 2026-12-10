# MERN Portfolio

A responsive developer portfolio with a public website and a protected admin dashboard.

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Authentication:** JWT stored in an HTTP-only cookie
- **Media:** Local uploads or Cloudinary
- **Email:** Nodemailer for contact messages and newsletters

## Features

### Public website

- Home, projects, project details, blog, blog posts, and custom 404 page
- Profile, about, skills, experience, education, certifications, and services
- Coding profiles and GitHub activity
- Search palette, dark/light themes, scroll progress, and back-to-top control
- Contact form, email subscriptions, first-party analytics, sitemap, and robots.txt
- SEO metadata and responsive layouts

### Admin dashboard

- JWT login and role-based access for `admin` and `editor`
- Dashboard and analytics
- CRUD management for projects, skills, experience, education, certifications, blog posts,
  testimonials, services, and social links
- Profile, resume, SEO, and website settings
- Contact-message management
- Subscriber management, CSV export, and newsletters
- Password updates and image/PDF uploads

## Prerequisites

- Node.js 18 or newer
- MongoDB running locally or a MongoDB Atlas database
- A Cloudinary account for persistent image and resume storage in hosted environments
- Optional: SMTP account for email notifications and newsletters
- Optional: GitHub personal access token for higher GitHub API limits

## Local setup

Create `server/.env` and `client/.env`. `.env` files are ignored by Git.

### 1. Configure the API

```env
# server/.env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/portfolio
JWT_SECRET=replace_with_at_least_32_random_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
COOKIE_SAMESITE=lax

ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_password

SMTP_HOST=
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASS=
MAIL_FROM=
CONTACT_RECEIVER=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

GITHUB_TOKEN=
```

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 2. Configure the frontend

For local development, no frontend environment variable is required because Vite proxies `/api`
and `/uploads` to the API on port 5000.

```env
# client/.env
# Optional; defaults to /api
VITE_API_URL=/api
```

### 3. Install and seed

```bash
cd server
npm install
npm run seed
npm run dev
```

The seed command creates the first admin, an empty profile and site settings, starter skills,
and starter services. It does not add sample projects, blog posts, or testimonials.

In another terminal:

```bash
cd client
npm install
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:5000>
- Health check: <http://localhost:5000/api/health>
- Admin login: <http://localhost:5173/admin/login>

Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then complete the profile and add content through
the admin dashboard.

## Environment variables

| Variable | Required | Description |
| --- | :---: | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | JWT signing secret; at least 32 characters in production |
| `JWT_EXPIRES_IN` | No | JWT lifetime, default `7d` |
| `CLIENT_URL` | No | Comma-separated allowed frontend origins |
| `COOKIE_SAMESITE` | No | Cookie SameSite mode; `lax` locally and `none` in production |
| `ADMIN_NAME` | No | Name used when seeding the admin |
| `ADMIN_EMAIL` | Yes for seed | Login email used by `npm run seed` |
| `ADMIN_PASSWORD` | Yes for seed | Login password used by `npm run seed` |
| `SMTP_*` | No | SMTP server credentials and mail settings |
| `MAIL_FROM` | No | From address; defaults to `SMTP_USER` |
| `CONTACT_RECEIVER` | No | Contact-form recipient; defaults to `SMTP_USER` |
| `CLOUDINARY_*` | No | Cloudinary image and document storage credentials |
| `GITHUB_TOKEN` | No | GitHub API token |
| `VITE_API_URL` | No | Frontend API base URL; defaults to `/api` |

Without SMTP settings, contact submissions are still saved in MongoDB, but no email is sent.

## Scripts

### Frontend

```bash
cd client
npm run dev      # Start Vite
npm run build    # Create a production build
npm run preview  # Preview the production build
```

### API

```bash
cd server
npm run dev      # Start with nodemon
npm start        # Start without nodemon
npm run seed     # Seed the admin and initial portfolio data
```

## API routes

### Public

- `GET /api/health`
- `GET /api/public/portfolio`
- `GET /api/public/github`
- `GET /api/search?q=term`
- `GET /api/projects`
- `GET /api/projects/:slug`
- `GET /api/blog`
- `GET /api/blog/:slug`
- `POST /api/contact`
- `POST /api/subscribers`
- `GET /api/subscribers/unsubscribe/:token`
- `POST /api/analytics/track`
- `GET /sitemap.xml`
- `GET /robots.txt`

### Authentication

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PUT /api/auth/password`

### Admin

Admin routes require authentication and the `X-Requested-With: XMLHttpRequest` header.

- Profile: `GET / PUT /api/admin/profile`
- Settings: `GET / PUT /api/admin/settings`
- CRUD: `/api/admin/projects`, `/skills`, `/experience`, `/education`,
  `/certifications`, `/blog`, `/testimonials`, `/services`, and `/social-links`
- Messages: `/api/admin/contacts`
- Subscribers: `/api/admin/subscribers`
- CSV export: `GET /api/admin/subscribers/export`
- Newsletter: `POST /api/admin/subscribers/newsletter`
- Uploads: `POST /api/admin/upload`
- Analytics: `GET /api/admin/analytics`
- Dashboard: `GET /api/admin/dashboard`

API responses use `{ success, message?, data, meta? }`. Errors use
`{ success: false, message, errors? }`.

## Deployment

### MongoDB Atlas

1. Create a cluster and database user.
2. Allow connections from the hosting provider or temporarily use `0.0.0.0/0` while testing.
3. Copy the Atlas connection string into `MONGODB_URI`.

### API on Render

1. Create a Web Service with `server` as the root directory.
2. Use `npm install` as the build command and `npm start` as the start command.
3. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and the optional
   SMTP, Cloudinary, and GitHub variables.
4. Set `COOKIE_SAMESITE=none` for cross-origin cookie authentication.
5. Run `npm run seed` once against the hosted database to create the first admin.

Use HTTPS origins in `CLIENT_URL`, for example:

```env
CLIENT_URL=https://your-site.vercel.app
```

### Frontend on Vercel

1. Import the repository and set `client` as the root directory.
2. Use Vite as the framework.
3. Replace `YOUR-RENDER-SERVICE` in `client/vercel.json` with the deployed Render hostname.
4. Set `VITE_API_URL=/api` if an environment variable is needed.

The Vercel rewrites proxy `/api`, `/uploads`, `/sitemap.xml`, and `/robots.txt` to the API. The
same-origin setup is also used so that the authentication cookie can work across browser contexts.

Cloudinary is recommended for hosted uploads because local files on Render have ephemeral storage.

### Production checks

- The API health endpoint must return `{ "success": true }`.
- The frontend must load `/admin/login`.
- MongoDB seeds and login must work.
- Cloudinary must accept image and PDF uploads.
- `COOKIE_SAMESITE` and `CLIENT_URL` must match the production domains.
- Submit the deployed `/sitemap.xml` URL to Google Search Console.

## Project structure

```text
client/
  src/
    components/       Shared UI, layouts, and admin components
    context/          Authentication, portfolio, and theme state
    data/             Admin resource definitions
    pages/            Public and admin pages
    routes/           Client-side routing
    services/         API and endpoint helpers
    styles/           Tailwind and global styles

server/
  controllers/        HTTP handlers
  middleware/         Authentication, validation, upload, and security
  models/             Mongoose models
  routes/             Public, auth, and admin routes
  scripts/            Database seed script
  services/           GitHub, mail, and upload integrations
  validators/         Request validators
```

## Notes

- The public frontend sets SEO tags dynamically with `react-helmet-async`.
- A GitHub token is optional; without one, GitHub API rate limits can affect repository/activity data.
- The manifest is included, but no PWA service worker is registered.
