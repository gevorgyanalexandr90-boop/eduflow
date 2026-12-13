# EduFlow — Online Learning Platform

EduFlow is a full-stack learning platform: a course catalog with search and filters, enrollment and demo checkout, a video lesson player with progress tracking, a student dashboard with learning statistics, and an admin panel for managing courses, lessons, students and categories.

**Live demo:** [eduflow-swart.vercel.app](https://eduflow-swart.vercel.app). Sign in as student `student@eduflow.dev` / `Student@2026` or admin `admin@eduflow.dev` / `Admin@2026` (demo data resets now and then).

**Stack:** React 19 · React Router · Vite · Node.js · Express 5 · SQLite (Node's built-in `node:sqlite`) · REST API · JWT auth

![EduFlow on desktop and mobile](portfolio/images/01-cover.png)

| Course catalog | Video lessons |
| --- | --- |
| ![Course catalog](portfolio/images/02-course-catalog.png) | ![Video lessons](portfolio/images/04-video-lessons.png) |
| **Student dashboard** | **Admin overview** |
| ![Student dashboard](portfolio/images/05-student-dashboard.png) | ![Admin overview](portfolio/images/06-admin-overview.png) |

More screenshots are in [`portfolio/images`](portfolio/images).

---

## Quick start

Requirements: **Node.js 22.13 or newer** (`node -v`). No database server is needed. SQLite is built into Node, and the database file is created and seeded automatically on first run.

```bash
# 1. Install everything (root, backend and frontend)
npm install

# 2. Start the API (http://localhost:5050) and the web app (http://localhost:5173)
npm run dev
```

Open **http://localhost:5173**.

### Demo accounts

| Role    | Email                 | Password       |
| ------- | --------------------- | -------------- |
| Student | `student@eduflow.dev` | `Student@2026` |
| Admin   | `admin@eduflow.dev`   | `Admin@2026`   |

The sign-in page has buttons that fill these in for you. You can also create a new account.

### Useful scripts (run from the project root)

| Command            | What it does                                                         |
| ------------------ | -------------------------------------------------------------------- |
| `npm run dev`      | API + web app with hot reload, and keeps the Live Server copy updated |
| `npm run seed`     | Wipe the database and re-seed the sample data                        |
| `npm run test:api` | End-to-end API smoke test (41 checks; run while the API is running) |
| `npm run build`    | Production build of the frontend into `frontend/dist`                |
| `npm run build:live` | One-off static build into `frontend/live` for Live Server           |
| `npm start`        | Start the API; if `frontend/dist` exists it serves the built app too |

**Production-style run:** `npm run build && npm start`, then open http://localhost:5050.

### Opening in VS Code

Open the `eduflow` folder, then run `npm install` and `npm run dev` in the integrated terminal. A **Debug API server** launch configuration is included (Run and Debug panel).

### Portfolio screenshots

`portfolio/capture.bat` (or `node portfolio/capture.mjs`) starts a separate demo copy of the app with a fresh database and takes desktop and mobile screenshots with Microsoft Edge into `portfolio/raw`. `python portfolio/compose.py` (needs Pillow) then builds the framed 4:3 images in `portfolio/images`.

### Opening with Live Server

Live Server serves plain files and can't run React source or the API, so `npm run dev` also writes a ready-built copy of the app to `frontend/live` and keeps it up to date.

1. Run `npm run dev` and leave it running (the API on port 5050 is still needed).
2. Right-click `index.html` in the project root (or `frontend/index.html`) and choose **Open with Live Server**. Both redirect to `frontend/live/index.html`.

The Live Server copy uses `#/` URLs (for example `…/frontend/live/index.html#/courses`) so pages work after a refresh, and it calls the API at `http://localhost:5050/api` (set in `frontend/vite.config.js`). The database file is named `.eduflow.db` so Live Server doesn't reload the page on every save.

---

## Deploying to Vercel

The repository is ready for [Vercel](https://vercel.com): import it at vercel.com/new and keep the defaults, since `vercel.json` already sets the build. The React app is served as static files from `frontend/dist`, and every `/api/*` request runs the Express API as one Vercel Function (`api/index.js` → `backend/app.js`).

- **Demo mode:** Vercel Functions can only write to `/tmp`, so the hosted database lives there and is rebuilt with the sample data whenever Vercel starts a fresh instance. New accounts and progress are kept for a while but can reset. The demo logins always work.
- **Environment variable:** set `JWT_SECRET` to a long random string in the Vercel project settings, so sign-ins stay valid across instances.

## Features

**Public site**
- Landing page with hero, live catalog statistics, popular categories, featured courses, testimonials, pricing and footer
- Course catalog with debounced search (title, description, instructor, category), category, difficulty and price filters, sorting and pagination. Filters are kept in the URL, so filtered views can be shared.
- Course details: objectives, an expandable curriculum, free preview lessons in a video modal, requirements, instructor profile, a rating breakdown and reviews
- Pricing page with monthly/yearly billing, a plan comparison table and an FAQ

**Students**
- Registration with live password-strength validation, login, and session restore
- Enrollment rules: free courses for everyone; paid courses are included in Pro/Premium; on the Free plan a paid course goes through a clearly labelled demo checkout
- Video learning page: native player (MP4/WebM, YouTube or Vimeo links), curriculum sidebar, mark complete/incomplete, previous/next, auto-complete when a video ends with an "Up next" prompt, resume-where-you-left-off, and a completion celebration
- Dashboard: personalized greeting, stat cards (enrolled, lessons, time learned with week-over-week trend, streak), continue-learning cards, a 7/30-day activity chart, overall progress ring, upcoming lessons, time-by-category donut, and a filterable course list
- Profile: edit details, change password, view and change plan
- Leave or update a review once enrolled

**Admins** (role-based access, enforced by both the API and the router)
- Overview: KPIs, a 30-day chart (enrollments, revenue or sign-ups), top courses, enrollments by category, plan distribution and recent enrollments
- Courses: search and filter; publish and feature toggles; create, edit and delete
- Course editor: details, learning-objective and requirement lists, cover pattern picker with live preview; add, rename and delete sections; add, edit, move and delete lessons
- Students: search, filter by role, change role or plan, delete accounts (with safeguards against removing yourself or the last admin)
- Categories: create, edit and delete with an icon and color picker

**Quality**
- Responsive from 360px phones to wide desktops (mobile navigation, filter drawer, lesson sidebar drawer, collapsible admin sidebar)
- Accessible: semantic markup, labelled controls, focus-trapped dialogs, visible keyboard focus, `prefers-reduced-motion` support
- Route-level code splitting, skeleton loaders, optimistic UI updates, toast notifications, empty and error states

---

## Project structure

```
eduflow/
├── package.json              # root scripts (dev / build / seed / test)
├── api/index.js              # Vercel Function entry (runs backend/app.js)
├── vercel.json               # Vercel build and routing
├── backend/
│   ├── app.js                # Express app: middleware, routes, static hosting, startup seeding
│   ├── server.js             # starts app.js on a local port
│   ├── config/               # env loading, SQLite connection, subscription plans
│   ├── models/               # schema + data-access layer (users, courses, enrollments, reviews, analytics…)
│   ├── controllers/          # request handlers (auth, courses, learning, dashboard, admin…)
│   ├── routes/               # REST endpoints + validation rules
│   ├── middleware/           # JWT auth, role guard, body validation, error handling, logging
│   ├── utils/                # password hashing & JWT, helpers, AppError
│   ├── seed/                 # sample catalog, instructors, learners, reviews + seeding logic
│   ├── scripts/              # seed.js (reset) and smoke-test.js
│   └── data/                 # .eduflow.db is created here
└── frontend/
    ├── index.html
    ├── vite.config.js        # dev proxy: /api → http://localhost:5050
    └── src/
        ├── main.jsx · App.jsx
        ├── api/              # fetch client + typed endpoint helpers
        ├── context/          # AuthContext, ToastContext
        ├── hooks/            # useAuth, useApi, useDebounce, useToast, useDocumentTitle
        ├── components/       # layout, ui, course, charts, home, auth, pricing, admin
        ├── pages/            # Home, Courses, CourseDetails, Learn, Dashboard, Profile, Pricing, Login, Register, admin/*
        ├── styles/           # design tokens + page/component stylesheets
        ├── assets/
        └── utils/            # formatting and validation
```

---

## REST API

Base URL: `http://localhost:5050/api`. Authenticated routes expect `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Create an account → `{ token, user }` |
| POST | `/auth/login` | public | Sign in → `{ token, user }` |
| GET | `/auth/me` | user | Current user |
| PUT | `/users/me` | user | Update name, headline, bio |
| PUT | `/users/me/password` | user | Change password |
| PUT | `/users/me/plan` | user | Change plan (`free` / `pro` / `premium`) |
| GET | `/users/me/dashboard` | user | Stats, activity, upcoming lessons, enrollments |
| GET | `/users/me/enrollments` | user | Enrolled courses with progress |
| GET | `/courses` | public | `search, category, level, price, sort, page, limit, featured` |
| GET | `/courses/:slug` | public | Details, curriculum, instructor, reviews, enrollment state |
| POST | `/courses/:id/enroll` | user | Enroll (`{ purchase: true }` for paid courses on Free) |
| POST | `/courses/:id/reviews` | enrolled | Create or update your review |
| GET | `/learn/courses/:slug` | enrolled | Full curriculum, video URLs and progress |
| POST | `/learn/lessons/:id/progress` | enrolled | `{ completed: true \| false }` |
| POST | `/learn/lessons/:id/access` | enrolled | Remember the last opened lesson |
| GET | `/categories` | public | Categories with course counts |
| POST / PUT / DELETE | `/categories[/:id]` | admin | Manage categories |
| GET | `/plans` | public | Subscription plans |
| GET | `/admin/stats` | admin | Platform KPIs and time series |
| GET / POST | `/admin/courses` | admin | List (including drafts) / create |
| GET / PUT / DELETE | `/admin/courses/:id` | admin | Read / update / delete |
| POST | `/admin/courses/:id/sections` | admin | Add a section |
| PUT / DELETE | `/admin/sections/:id` | admin | Rename / delete a section |
| POST | `/admin/sections/:id/lessons` | admin | Add a lesson |
| PUT / DELETE | `/admin/lessons/:id` | admin | Edit / delete a lesson |
| GET | `/admin/users` | admin | `search, role, page, limit` |
| PUT / DELETE | `/admin/users/:id` | admin | Change role or plan / delete |

Errors share one shape: `{ "message": "…", "errors": { "field": "…" } }`, with standard status codes (400, 401, 402, 403, 404, 409).

---

## Security notes

- Passwords are hashed with **scrypt** and a per-user salt. Tokens are **HS256 JWTs** signed with `JWT_SECRET`; set your own in `backend/.env` (copy `.env.example`) before deploying.
- Every protected route re-loads the user from the database, so role or plan changes take effect immediately.
- Input is validated on both client and server. SQL uses parameterized statements throughout.
- Login errors don't reveal whether an email is registered.

## Configuration

`backend/.env` (optional; defaults work for local development):

```
PORT=5050
JWT_SECRET=change-me-to-a-long-random-string
JWT_EXPIRES_IN=604800
CLIENT_URL=http://localhost:5173
DB_PATH=data/.eduflow.db
```

`frontend/.env` (optional): `VITE_API_URL` when the API is hosted on a different domain.

## Sample content

The catalog has 15 courses, 8 categories, 8 instructors, 148 lessons, 30 users, enrollments and reviews, all generated relative to today's date so charts always show recent activity. Instructors, learners and testimonials are fictional. Lesson videos are public sample clips from Google's test-media bucket; replace them with your own recordings (MP4, YouTube or Vimeo URLs) from the admin course editor. Checkout and plan billing are demo flows: no payment details are collected and nothing is charged.

## Troubleshooting

- **`No such built-in module: node:sqlite`**: upgrade Node to 22.13+ (Node 24 LTS recommended).
- **Port already in use**: set `PORT` in `backend/.env`, and `VITE_API_PROXY=http://localhost:<port>` when running the frontend.
- **Start over with fresh data**: `npm run seed`.
