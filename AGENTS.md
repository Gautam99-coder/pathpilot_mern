# AGENTS.md — PathPilot (MERN)

This file gives AI coding agents an accurate map of **PathPilot**'s architecture, codebase structure, API contract, data models, conventions, and workflows. Always inspect the actual source files before editing; this guide is a map, not a substitute for reading the code.

> **Security:** Never inspect, print, copy, or commit `backend/.env` or any real secrets/credentials. Use `backend/.env.example` as the template for environment variables.

---

## 1. Project Overview

**PathPilot** is a full-stack MERN career-roadmap and learning platform with three roles/experiences:

- **Guest (public):** Browse career paths, roadmaps, course details, features, resources, about, contact, and PathFinder.
- **User (learner):** Enroll in career paths, study phases/modules, take phase quizzes, track progress/streaks, receive notifications, download PDF certificates (jsPDF), and optionally donate via Razorpay.
- **Admin:** View dashboard stats, manage users & enrollments, create/edit/delete career paths, bulk-import courses from JSON, generate courses/quizzes via Groq AI, send notifications, and review/reply to contact messages.

---

## 2. Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, Tailwind CSS 4 (`@tailwindcss/postcss`), jsPDF 4, html2canvas |
| **Backend** | Node.js (ES modules, `"type": "module"`), Express 5, Mongoose 9 |
| **Database** | MongoDB (connection string via `MONGODB_URI`) |
| **Auth** | JWT Bearer tokens (`Authorization: Bearer <token>`) + `bcryptjs` + 60s in-memory user cache |
| **Email** | Gmail API OAuth (preferred for Render), Resend API, or Nodemailer SMTP (`EMAIL_USER` / `EMAIL_PASS`) |
| **AI Generation** | Optional Groq API (`GROQ_API_KEY`, `GROQ_MODEL`, default `openai/gpt-oss-120b`) |
| **Payments** | Razorpay donation orders & verification (referenced in `userController.js` / `Donation.js`) |
| **Testing** | Node built-in test runner (`node --test`) in `backend/test/` |

---

## 3. Repository Structure

```text
pathpilot_mern/
├── AGENTS.md                        # This AI-agent guide
├── ream.md                          # Earlier project brief (some routes/notes superseded by code)
├── PROJECT_STRUCTURE.md             # Empty placeholder
├── backend/
│   ├── server.js                    # Express app entry, CORS, JSON(10mb), routes, error/404 handlers, MongoDB connect
│   ├── package.json                 # ESM backend; dev/start/test/fix-user-status scripts
│   ├── .env.example                 # Required & optional env var template
│   ├── seedPaths.js                 # Career path seeding script
│   ├── fix_indexes.js               # Index repair helper
│   ├── test_auth_hang.mjs           # Standalone auth debug script
│   ├── test_db_backend.mjs          # Standalone DB debug script
│   ├── controllers/
│   │   ├── authController.js        # Register, verify OTP, login, forgot/reset password, profile, contact, seed-admin
│   │   ├── adminController.js       # Stats, CRUD paths/users, JSON import, Groq AI generate, notifications, contacts
│   │   ├── userController.js        # Enroll, dashboard, notifications, progress, phase complete, quiz/cert, donations
│   │   └── pathController.js        # Public list/get career paths and rating
│   ├── middleware/
│   │   └── authMiddleware.js        # protect (JWT + 60s userCache + ban check), admin, invalidateUserCache
│   ├── models/
│   │   ├── User.js                  # Users (role: user|admin, status: active|banned, isEmailVerified, profile fields)
│   │   ├── CareerPath.js            # Courses/roadmaps with embedded phases, files, links, quizzes, ratings, titleKey
│   │   ├── Enrollment.js            # User <-> CareerPath progress, quizScores, streak, learningHours, certificate state
│   │   ├── Contact.js               # Guest/user contact messages, status, adminNotes, adminReply
│   │   ├── Donation.js              # Razorpay orders (amount, amountPaise, currency, receipt, orderId, status)
│   │   ├── Notification.js          # Broadcast/feedback/update/contact notifications (audience: all|users|admins)
│   │   └── OTP.js                   # Email verification & password reset OTPs (TTL: 300s)
│   ├── routes/
│   │   ├── authRoutes.js            # /api/auth/*
│   │   ├── adminRoutes.js           # /api/admin/* (router.use(protect, admin))
│   │   ├── userRoutes.js            # /api/user/* (router.use(protect))
│   │   └── pathRoutes.js            # /api/paths/*
│   ├── scripts/
│   │   ├── createGmailRefreshToken.js
│   │   ├── fixIndexes.js
│   │   ├── fixUserStatus.js
│   │   └── seedAdmin.js
│   ├── test/
│   │   └── courseImport.test.js     # Unit tests for course import validation
│   └── utils/
│       └── courseImportValidation.js # validateImportedCourse()
└── Frontend/
    ├── package.json                 # Vite + React 19 + Tailwind 4 scripts
    ├── vite.config.js               # Alias '@' -> '/src', dev proxy '/api' -> API_PROXY_TARGET || http://127.0.0.1:5005
    ├── index.html
    ├── eslint.config.js
    ├── postcss.config.js
    ├── public/assets/               # Static images & brand marks
    └── src/
        ├── main.jsx
        ├── App.jsx                  # BrowserRouter, PathPilotIntro, ThemeToggle, modular routes, legacy redirects
        ├── api.js                   # apiFetch(path, options) prepending VITE_API_URL for '/api/*' requests
        ├── index.css / App.css
        ├── utils/
        │   └── youtube.js           # YouTube URL helpers
        ├── routes/
        │   ├── guestRoutes.jsx      # Public routes (/, /about, /features, /career-paths, /roadmap/:id, /course/:title, ...)
        │   ├── userRoutes.jsx       # Protected user routes under /workspace/* (plus /certificate)
        │   └── adminRoutes.jsx      # Protected admin routes under /admin/*
        ├── components/
        │   ├── guards/
        │   │   ├── ProtectedRoute.jsx   # Checks localStorage 'token' and 'userRole'
        │   │   └── PublicRoute.jsx      # Redirects signed-in users away from /login and /register
        │   ├── shared/              # AuthLayout, BrandLogo, AmbientVideo, PathPilotIntro, PathPilotLoader, Reveal, ThemeToggle, LegacyRouteRedirect
        │   ├── guest/               # GuestNavbar, GuestFooter
        │   ├── user/                # UserLayout, UserLayoutRoute, UserNavbar, UserSidebar, UserFooter, UserLogoutButton
        │   ├── admin/               # AdminSidebar
        │   └── resources/           # ResourceLibraryPage
        └── pages/
            ├── NotFound.jsx
            ├── auth/                # Login, Register, ForgotPassword
            ├── guest/               # GuestHome, GuestAbout, GuestFeatures, GuestCareerPath, GuestResources, GuestContact, GuestCourseDetail, GuestRoadmapDetail
            ├── user/                # UserHome, UserProfile, UserCareerPath, UserFeatures, UserResources, UserAbout, UserContact, UserCourseDetail, UserEnroll, UserCertificates, UserProgress, UserSettings, UserRoadmaps, UserEditPath, UserCourse, UserModule, UserQuize, CertificatePage, PathFinder
            └── admin/               # AdminDashboard, AdminUsers, AdminAddUser, AdminUserGroup, AdminCareerPath, AdminCourses, AdminCreatePath, AdminEditPath, AdminNotifications, AdminSettings, AdminManageHome/About/Contact/Features/Footer/Resources
```

---

## 4. Backend API Reference

All API routes are mounted in `backend/server.js`. Default port is `5005` (`process.env.PORT || 5005`).

### Public & Health
- `GET /` — Health text (`PathPilot Backend API is running`)
- `GET /api/debug-users` — **Temporary debug route** returning users without passwords (treat carefully; do not rely on it for features).

### Auth (`/api/auth` — `backend/routes/authRoutes.js`)
| Method | Endpoint | Auth | Handler |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `registerUser` (sends email OTP) |
| `POST` | `/api/auth/verify-email` | Public | `verifyEmail` |
| `POST` | `/api/auth/login` | Public | `loginUser` (returns JWT) |
| `POST` | `/api/auth/forgot-password` | Public | `forgotPassword` |
| `POST` | `/api/auth/reset-password` | Public | `resetPassword` |
| `POST` | `/api/auth/contact` | Public | `submitContactMessage` |
| `GET` | `/api/auth/profile` | `protect` | `getProfile` |
| `PUT` | `/api/auth/profile` | `protect` | `updateProfile` |
| `POST` | `/api/auth/seed-admin` | Public | `seedAdmin` |

### Career Paths (`/api/paths` — `backend/routes/pathRoutes.js`)
| Method | Endpoint | Auth | Handler |
| --- | --- | --- | --- |
| `GET` | `/api/paths` | Public | `getCareerPaths` |
| `GET` | `/api/paths/:id` | Public | `getCareerPathById` |
| `POST` | `/api/paths/:id/rate` | `protect` | `rateCareerPath` |

### Learner / User (`/api/user` — `backend/routes/userRoutes.js`)
All routes require `protect`.
| Method | Endpoint | Handler |
| --- | --- | --- |
| `POST` | `/api/user/enroll/:pathId` | `enrollInPath` |
| `GET` | `/api/user/dashboard` | `getUserDashboard` |
| `GET` | `/api/user/notifications` | `getUserNotifications` |
| `GET` | `/api/user/progress/:pathId` | `getEnrollmentProgress` |
| `POST` | `/api/user/progress/:pathId/complete-phase` | `markPhaseComplete` |
| `POST` | `/api/user/progress/:pathId/quiz` | `completeQuizAndAwardCertificate` |
| `POST` | `/api/user/progress/:pathId/donation/order` | `createDonationOrder` |
| `POST` | `/api/user/progress/:pathId/donation/verify` | `verifyDonationPayment` |

### Admin (`/api/admin` — `backend/routes/adminRoutes.js`)
All routes require `protect` **and** `admin` (`router.use(protect, admin)`).
| Method | Endpoint | Handler |
| --- | --- | --- |
| `GET` | `/api/admin/stats` | `getDashboardStats` |
| `POST` | `/api/admin/paths` | `createCareerPath` |
| `POST` | `/api/admin/paths/import` | `importCareerPaths` |
| `POST` | `/api/admin/paths/generate-ai` | `generateCareerPathWithGroq` |
| `PUT` | `/api/admin/paths/:id` | `updateCareerPath` |
| `DELETE` | `/api/admin/paths/:id` | `deleteCareerPath` |
| `GET` | `/api/admin/users` | `getUsers` |
| `POST` | `/api/admin/users` | `createUser` |
| `PUT` | `/api/admin/users/:id` | `updateUser` |
| `DELETE` | `/api/admin/users/:id` | `deleteUser` |
| `GET` | `/api/admin/user-enrollments/:userId` | `getUserEnrollments` |
| `POST` | `/api/admin/notifications` | `sendNotification` |
| `GET` | `/api/admin/notifications` | `getNotifications` |
| `PATCH` | `/api/admin/notifications/:id/read` | `markNotificationRead` |
| `GET` | `/api/admin/contacts` | `getContacts` |
| `PATCH` | `/api/admin/contacts/:id` | `updateContactStatus` |
| `POST` | `/api/admin/contacts/:id/reply` | `replyToContact` |

---

## 5. Data Models (Mongoose)

- **`User`** (`backend/models/User.js`): `name`, `email` (unique), `password`, `role` (`'user' | 'admin'`, default `'user'`), `status` (`'active' | 'banned'`, default `'active'`), `isEmailVerified`, `avatar`, `bio`, `location`, `website`, `phone`.
- **`CareerPath`** (`backend/models/CareerPath.js`): `title` (trimmed), `titleKey` (unique, sparse, `select: false`, auto-set lowercase via `pre('validate')`), `description`, `image`, `category`, `metadata` (`Mixed`), `phases[]`, `ratings[]` (`{ user, rating (1-5), review }`).
  - Each **phase**: `title`, `description`, `content`, `files[]` (`{ title, url }`), `links[]` (`{ title, url }`), `quizzes[]` (`{ question, options[], correctAnswer }`).
  - **Important quiz format:** `correctAnswer` is persisted as the **exact matching option text** (string). Importers/validators accept either option index or option text, converting indexes to text on save.
- **`Enrollment`** (`backend/models/Enrollment.js`): unique index on `{ user: 1, careerPath: 1 }`. Fields: `progress` (0–100), `streak`, `learningHours`, `lastActive`, `completedPhases[]` (phase IDs or indices as strings), `quizScores[]` (`{ phaseIndex, score, totalQuestions, correctAnswers, completedAt }`), `certificateAwarded`, `certificateUrl`.
  - Instance methods: `getAverageQuizScore()` and `isCertificateEligible()` (`>= 60` average quiz score).
- **`OTP`** (`backend/models/OTP.js`): `email`, `otp`, `purpose` (`'email-verification' | 'password-reset'`), `createdAt` (MongoDB TTL `expires: 300`).
- **`Contact`** (`backend/models/Contact.js`): `name`, `email`, `subject`, `message`, `source` (`'guest' | 'user'`), `status` (`'new' | 'reviewed' | 'resolved'`), `adminNotes`, `adminReply`, `repliedAt`.
- **`Donation`** (`backend/models/Donation.js`): `user`, `careerPath`, `enrollment`, `amount`, `amountPaise`, `currency` (`'INR'`), `receipt` (unique), `orderId` (unique), `paymentId`, `signature`, `status` (`'created' | 'paid' | 'failed'`), `paidAt`, `notes`.
- **`Notification`** (`backend/models/Notification.js`): `title`, `message`, `type` (`'broadcast' | 'feedback' | 'update' | 'contact'`), `audience` (`'all' | 'users' | 'admins'`), `isRead`, `date`.

---

## 6. Frontend Routing & Auth Conventions

- **API helper:** Use `apiFetch('/api/...')` from `Frontend/src/api.js`. It automatically prepends `import.meta.env.VITE_API_URL` in production and falls back to relative `/api/...` (proxied to `http://127.0.0.1:5005` by Vite) in local dev.
- **Auth tokens:** Stored in `localStorage` as `'token'` and `'userRole'`. Protected requests send `Authorization: Bearer ${localStorage.getItem('token')}`.
- **Route groups:**
  - **Auth:** `/login`, `/register` (wrapped in `PublicRoute`), `/forgot-password`.
  - **Guest (public):** `/`, `/about`, `/features`, `/career-paths`, `/roadmap/:id`, `/resources`, `/contact`, `/course/:title`, `/path-finder`.
  - **User (`requiredRole="user"`):** `/workspace/home`, `/workspace/profile`, `/workspace/career-paths`, `/workspace/features`, `/workspace/resources`, `/workspace/about`, `/workspace/contact`, `/workspace/course/:id`, `/workspace/enroll/:id`, `/workspace/enrolluser`, `/workspace/certificates`, `/workspace/progress/:id`, `/workspace/settings`, `/workspace/career-mgmt`, `/workspace/edit-path/:id`, `/workspace/course/:title/learn`, `/workspace/module`, `/workspace/quiz`, `/workspace/path-finder`, and `/certificate`.
  - **Admin (`requiredRole="admin"`):** `/admin/dashboard`, `/admin/users`, `/admin/career-paths`, `/admin/courses`, `/admin/create-path`, `/admin/edit-path/:id`, `/admin/settings`, `/admin/add-user`, `/admin/manage-home`, `/admin/manage-about`, `/admin/manage-contact`, `/admin/manage-features`, `/admin/manage-footer`, `/admin/manage-resources`, `/admin/notifications`, `/admin/user-groups/:id`.
  - **Legacy redirects:** `LegacyRouteRedirect` maps `/guest/*` -> `/*` (with `/guest` & `/guest/home` -> `/`) and `/user/*` -> `/workspace/*` (with `/user` & `/user/home` -> `/workspace/home`).

---

## 7. Course Import & Media Rules

Validated by `validateImportedCourse()` in `backend/utils/courseImportValidation.js`:
- Required strings: `title`, `description`, `category`.
- `image`: HTTPS URL (`<= 2048` chars) from `images.unsplash.com` or ending in `.png|.jpg|.jpeg|.webp|.gif|.avif`. Do **not** store large base64 data URLs in MongoDB.
- `phases`: non-empty array; each phase requires `title`, `content`, and at least one quiz with `>= 2` non-empty options and a valid `correctAnswer` (index or exact option text).
- Optional `videoUrl`, `files[]`, and `links[]` must use valid `http://` or `https://` URLs with `title` + `url` for resources.

---

## 8. Environment Variables (`backend/.env.example`)

- **Required:** `MONGODB_URI`, `JWT_SECRET`
- **Email (recommended):** `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, `EMAIL_USER`
- **Email (fallbacks):** `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_PASS`, `SMTP_PORT`
- **AI (optional):** `GROQ_API_KEY`, `GROQ_MODEL` (default `openai/gpt-oss-120b`)
- **Frontend:** `VITE_API_URL` (production backend URL), `API_PROXY_TARGET` (optional local Vite proxy override, default `http://127.0.0.1:5005`)

---

## 9. Local Development & Verification Commands

Run backend and frontend in separate terminals:

```powershell
# Backend (http://localhost:5005)
cd backend
npm install
npm run dev

# Frontend (Vite dev server, proxies /api -> http://127.0.0.1:5005)
cd Frontend
npm install
npm run dev
```

Verification:

```powershell
# Backend unit tests (node --test)
cd backend
npm test

# Frontend production build
cd Frontend
npm run build

# Frontend lint (prefer targeting edited files if legacy files have pre-existing lint errors)
cd Frontend
npm run lint
```

---

## 10. Rules for AI Coding Agents

1. **Read before editing:** Inspect the specific page, route, controller, and model before making changes.
2. **Backend auth is authoritative:** `ProtectedRoute` is UX only; enforce `protect` / `admin` on Express routes.
3. **Cache invalidation:** Whenever updating a user's `role`, `status`, or profile fields in backend handlers, call `invalidateUserCache(userId)` from `backend/middleware/authMiddleware.js` so the 60s cache doesn't serve stale data.
4. **Preserve routes & legacy compatibility:** Keep `/guest/*`, `/user/*` redirects, `/course/:title`, and existing MongoDB field shapes working unless explicitly asked to migrate.
5. **Express 5 & ESM:** Backend uses `"type": "module"` and Express 5—use explicit `.js` extensions on local imports and follow Express 5 async/routing behavior.
6. **Consistent certificates:** Certificate eligibility (`>= 60%` average quiz score) is enforced in `Enrollment.methods.isCertificateEligible()`; PDF generation uses `jsPDF` in `Frontend/src/pages/user/CertificatePage.jsx`.
7. **No invented APIs or secrets:** Never invent endpoints/env vars or commit `.env` files.
8. **Verify changes:** Run relevant tests (`npm test` in `backend`, `npm run build` and targeted ESLint in `Frontend`) and report honestly what was and wasn't tested against a live DB.
