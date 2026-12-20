# PROJECT_UI_AUDIT.md — PathPilot (MERN)

> Read-only audit generated from inspecting the actual repository at `pathpilot_mern`. No existing source files were modified. Where a detail was not directly verified by reading the file, it is marked **Unknown** with the location checked.

---

## 1. Project Overview
- **What the product does:** PathPilot is a full-stack MERN career guidance and learning platform. Visitors explore career roadmaps and resources; signed-in students complete an onboarding profile, run AI career discovery, generate personalized learning plans, chat with an AI assistant, enroll in multi-phase courses, take quizzes, track progress, and download PDF certificates. Admins manage multi-stream categories, career paths, bulk JSON imports, AI-generated quiz drafts, question bank, users, notifications, and contact inquiries.
- **Target users and roles:**
  - **Guest** (unauthenticated visitor): Public browsing, Path Finder, resource library, contact/course suggestion form.
  - **User / Learner** (`role: 'user'`): Authenticated workspace under `/workspace/*` plus `/certificate`.
  - **Admin** (`role: 'admin'`): Authenticated console under `/admin/*`.
- **Main goal of the website:** Help students across all educational streams discover realistic career paths, understand qualifications, follow structured roadmaps, access curated free resources, and track measurable learning progress.

---

## 2. Tech Stack
- **Framework:** React `^19.2.4`, Vite `^8.0.0`, React DOM `^19.2.4` (`Frontend/package.json`). Backend: Node.js ES Modules (`"type": "module"`), Express `^5.2.1`, Mongoose `^9.4.1` (`backend/package.json`).
- **Styling approach:** Tailwind CSS `^4.2.1` (`@tailwindcss/postcss`), PostCSS `^8.5.8`, custom `@theme` tokens and CSS variables in `Frontend/src/index.css`. No MUI, shadcn, Bootstrap, or styled-components installed.
- **UI / icon / font / media libraries:**
  - Icons: **Material Icons Round** (Google Fonts CDN) + **Font Awesome 6.0.0** CDN in `Frontend/index.html`. No Lucide installed.
  - Fonts: **Inter** (sans, weights 400–700) and **Newsreader** (serif, normal/italic, optical size 6–72) via Google Fonts in `Frontend/index.html`.
  - PDF export: `jspdf` `^4.2.1` and `html2canvas` `^1.4.1`.
  - Animation / 3D libraries: None installed (no GSAP, Framer Motion, Three.js). Motion is pure CSS keyframes + `IntersectionObserver` (`Reveal.jsx`).
- **State management:** React local state (`useState`, `useEffect`, `useCallback`, `useMemo`) + `localStorage` (`token`, `userRole`, `userName`, `userEmail`, `rememberedEmail`, `pathpilot-theme`) and `sessionStorage`. No Redux/Zustand/Context store detected.
- **Routing:** `react-router-dom` `^7.13.1` (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Navigate`).
- **API / backend type:** REST JSON API mounted at `/api/*` via Express 5 (`backend/server.js`), accessed through `apiFetch(path, options)` in `Frontend/src/api.js` (prepends `VITE_API_URL` in production; Vite proxies `/api` to `http://127.0.0.1:5005` locally per `Frontend/vite.config.js`).

---

## 3. Folder Structure

```text
pathpilot_mern/
├── AGENTS.md                        # AI coding guide
├── PATHPILOT_2_UPGRADE.md           # Upgrade, API, env, Postman & deployment guide
├── ream.md                          # Earlier project brief
├── PROJECT_STRUCTURE.md             # Empty file
├── backend/
│   ├── server.js                    # Express 5 entry, CORS, security headers, API mounts
│   ├── middleware/                  # authMiddleware.js, rateLimitMiddleware.js
│   ├── models/                      # User, CareerPath, Enrollment, Contact, Donation, Notification, OTP, CareerProfile, LearningPlan, Resource, QuizGenerationJob, Subscription, AiUsage, CareerCategory
│   ├── controllers/                 # authController, adminController, userController, pathController, careerController, resourceController, subscriptionController, quizAdminController
│   ├── routes/                      # authRoutes, adminRoutes, userRoutes, pathRoutes, careerRoutes, resourceRoutes, subscriptionRoutes
│   ├── utils/                       # groqClient, quizValidation, razorpayUtils, courseImportValidation, defaultCategories
│   └── test/                        # courseImport.test.js, quizValidation.test.js, razorpayUtils.test.js
└── Frontend/
    ├── index.html                   # Fonts, icons, meta/OG tags, theme init script
    ├── vite.config.js               # '@' alias -> /src, '/api' dev proxy
    ├── public/
    │   ├── robots.txt               # Disallows /workspace/, /admin/, /certificate, /api/
    │   ├── sitemap.xml              # Public routes sitemap
    │   └── assets/                  # Category PNGs, hero.png, pathpilot.png, brand mark
    └── src/
        ├── api.js                   # apiFetch() wrapper
        ├── index.css                # Tailwind v4 @theme + CSS custom properties + editorial classes
        ├── App.css                  # Legacy app styles (Unknown full contents; not read line-by-line)
        ├── App.jsx                  # Router composition + PathPilotIntro + ThemeToggle + LegacyRouteRedirect
        ├── routes/                  # guestRoutes.jsx, userRoutes.jsx, adminRoutes.jsx
        ├── utils/youtube.js         # YouTube helper utilities
        ├── assets/                  # Branding images, posters, 2 MP4 videos
        ├── components/
        │   ├── admin/               # AdminSidebar.jsx
        │   ├── guards/              # ProtectedRoute.jsx, PublicRoute.jsx
        │   ├── guest/               # GuestNavbar.jsx, GuestFooter.jsx
        │   ├── resources/           # ResourceLibraryPage.jsx
        │   ├── shared/              # AuthLayout, BrandLogo, PathPilotGuide, AmbientVideo, LegacyRouteRedirect, PathPilotIntro, PathPilotLoader, Reveal, ThemeToggle
        │   └── user/                # UserLayout, UserLayoutRoute, UserNavbar, UserSidebar, UserFooter, UserLogoutButton
        └── pages/
            ├── NotFound.jsx
            ├── auth/                # Login, Register, ForgotPassword
            ├── guest/               # 8 guest pages
            ├── user/                # 25 user pages (incl. PathPilot 2.0 pages)
            └── admin/               # 18 admin pages (incl. AdminAiQuizGenerator, AdminCategories)
```

Global styles, theme, and config live in:
- `Frontend/src/index.css` (design tokens, dark theme overrides, buttons, inputs, motion keyframes)
- `Frontend/index.html` (theme bootstrapping script, fonts, icon CDNs, SEO meta)
- `Frontend/vite.config.js` (alias & proxy)

---

## 4. Page Inventory

| Route | File path | Purpose | Auth required? | Roles |
| --- | --- | --- | --- | --- |
| `/` | `Frontend/src/pages/guest/GuestHome.jsx` | Public editorial homepage | No | Guest / All |
| `/about` | `Frontend/src/pages/guest/GuestAbout.jsx` | About PathPilot & live catalog metrics | No | Guest / All |
| `/features` | `Frontend/src/pages/guest/GuestFeatures.jsx` | How It Works + promo video | No | Guest / All |
| `/career-paths` | `Frontend/src/pages/guest/GuestCareerPath.jsx` | Browse/filter published career paths | No | Guest / All |
| `/roadmap/:id` | `Frontend/src/pages/guest/GuestRoadmapDetail.jsx` | Public roadmap detail by ID | No | Guest / All |
| `/resources` | `Frontend/src/pages/guest/GuestResources.jsx` | Public resource library wrapper | No | Guest / All |
| `/contact` | `Frontend/src/pages/guest/GuestContact.jsx` | Contact & course suggestion form | No | Guest / All |
| `/course/:title` | `Frontend/src/pages/guest/GuestCourseDetail.jsx` | Public course detail lookup by title | No | Guest / All |
| `/path-finder` | `Frontend/src/pages/user/PathFinder.jsx` | 4-question IT-focused path finder | No | Guest / User |
| `/login` | `Frontend/src/pages/auth/Login.jsx` | Email/password login (`PublicRoute`) | No (redirects if authed) | Guest |
| `/register` | `Frontend/src/pages/auth/Register.jsx` | 2-step signup + 6-digit email OTP (`PublicRoute`) | No (redirects if authed) | Guest |
| `/forgot-password` | `Frontend/src/pages/auth/ForgotPassword.jsx` | 2-step OTP password reset | No | Guest / All |
| `/workspace/home` | `Frontend/src/pages/user/UserHome.jsx` | Student career workspace dashboard | Yes | `user` |
| `/workspace/onboarding` | `Frontend/src/pages/user/UserOnboarding.jsx` | 3-step multi-stream student profile setup | Yes | `user` |
| `/workspace/discover` | `Frontend/src/pages/user/UserCareerDiscovery.jsx` | AI Career Discovery (Groq) + roadmap CTA | Yes | `user` |
| `/workspace/my-plan` | `Frontend/src/pages/user/UserMyPlan.jsx` | Personalized `LearningPlan` phase tracker | Yes | `user` |
| `/workspace/assistant` | `Frontend/src/pages/user/UserAiAssistant.jsx` | Context-aware AI career assistant chat | Yes | `user` |
| `/workspace/plans` | `Frontend/src/pages/user/UserPlans.jsx` | Free vs Pro plans (Razorpay Test Mode) & AI usage | Yes | `user` |
| `/workspace/profile` | `Frontend/src/pages/user/UserProfile.jsx` | Learner profile view/edit | Yes | `user` |
| `/workspace/career-paths` | `Frontend/src/pages/user/UserCareerPath.jsx` | Authenticated course browser | Yes | `user` |
| `/workspace/features` | `Frontend/src/pages/user/UserFeatures.jsx` | Workspace How It Works | Yes | `user` |
| `/workspace/resources` | `Frontend/src/pages/user/UserResources.jsx` | Authenticated resource library wrapper | Yes | `user` |
| `/workspace/about` | `Frontend/src/pages/user/UserAbout.jsx` | Workspace About page | Yes | `user` |
| `/workspace/contact` | `Frontend/src/pages/user/UserContact.jsx` | Suggest a course / contact | Yes | `user` |
| `/workspace/course/:id` | `Frontend/src/pages/user/UserCourseDetail.jsx` | Course detail by ID | Yes | `user` |
| `/workspace/enroll/:id` | `Frontend/src/pages/user/UserEnroll.jsx` | Enrollment flow for a path | Yes | `user` |
| `/workspace/enrolluser` | `Frontend/src/pages/user/UserEnroll.jsx` | Alternate enrollment route | Yes | `user` |
| `/workspace/certificates` | `Frontend/src/pages/user/UserCertificates.jsx` | Earned certificates list | Yes | `user` |
| `/workspace/progress/:id` | `Frontend/src/pages/user/UserProgress.jsx` | Course progress tracker & donation UI | Yes | `user` |
| `/workspace/settings` | `Frontend/src/pages/user/UserSettings.jsx` | Account & profile settings | Yes | `user` |
| `/workspace/career-mgmt` | `Frontend/src/pages/user/UserRoadmaps.jsx` | User roadmaps list | Yes | `user` |
| `/workspace/edit-path/:id` | `Frontend/src/pages/user/UserEditPath.jsx` | Edit user path view | Yes | `user` |
| `/workspace/course/:title/learn` | `Frontend/src/pages/user/UserCourse.jsx` | Course learning view by title | Yes | `user` |
| `/workspace/module` | `Frontend/src/pages/user/UserModule.jsx` | Phase/module learning resources view | Yes | `user` |
| `/workspace/quiz` | `Frontend/src/pages/user/UserQuize.jsx` | Stage quiz runner | Yes | `user` |
| `/workspace/path-finder` | `Frontend/src/pages/user/PathFinder.jsx` | Path finder inside workspace | Yes | `user` |
| `/certificate` | `Frontend/src/pages/user/CertificatePage.jsx` | jsPDF certificate preview & download | Yes | `user` |
| `/admin/dashboard` | `Frontend/src/pages/admin/AdminDashboard.jsx` | Admin overview stats & recent activity | Yes | `admin` |
| `/admin/categories` | `Frontend/src/pages/admin/AdminCategories.jsx` | Multi-stream career category CRUD | Yes | `admin` |
| `/admin/career-paths` | `Frontend/src/pages/admin/AdminCareerPath.jsx` | Career path list + JSON bulk import | Yes | `admin` |
| `/admin/courses` | `Frontend/src/pages/admin/AdminCourses.jsx` | Admin courses / enrollments view | Yes | `admin` |
| `/admin/create-path` | `Frontend/src/pages/admin/AdminCreatePath.jsx` | Create path, phases & quizzes | Yes | `admin` |
| `/admin/edit-path/:id` | `Frontend/src/pages/admin/AdminEditPath.jsx` | Edit existing path & quizzes | Yes | `admin` |
| `/admin/ai-quizzes` | `Frontend/src/pages/admin/AdminAiQuizGenerator.jsx` | Groq AI quiz generator, draft editor, question bank | Yes | `admin` |
| `/admin/users` | `Frontend/src/pages/admin/AdminUsers.jsx` | User list & management | Yes | `admin` |
| `/admin/add-user` | `Frontend/src/pages/admin/AdminAddUser.jsx` | Create user form | Yes | `admin` |
| `/admin/user-groups/:id` | `Frontend/src/pages/admin/AdminUserGroup.jsx` | User enrollment group detail | Yes | `admin` |
| `/admin/notifications` | `Frontend/src/pages/admin/AdminNotifications.jsx` | Broadcast alerts & contact replies | Yes | `admin` |
| `/admin/settings` | `Frontend/src/pages/admin/AdminSettings.jsx` | Admin settings | Yes | `admin` |
| `/admin/manage-home` | `Frontend/src/pages/admin/AdminManageHome.jsx` | CMS Home editor (exact persistence Unknown) | Yes | `admin` |
| `/admin/manage-about` | `Frontend/src/pages/admin/AdminManageAbout.jsx` | CMS About editor (exact persistence Unknown) | Yes | `admin` |
| `/admin/manage-contact` | `Frontend/src/pages/admin/AdminManageContact.jsx` | CMS Contact editor (exact persistence Unknown) | Yes | `admin` |
| `/admin/manage-features` | `Frontend/src/pages/admin/AdminManageFeatures.jsx` | CMS Features editor (exact persistence Unknown) | Yes | `admin` |
| `/admin/manage-footer` | `Frontend/src/pages/admin/AdminManageFooter.jsx` | CMS Footer editor (exact persistence Unknown) | Yes | `admin` |
| `/admin/manage-resources` | `Frontend/src/pages/admin/AdminManageResources.jsx` | CMS Resources editor (exact persistence Unknown) | Yes | `admin` |
| `/guest/*`, `/user/*` | `Frontend/src/components/shared/LegacyRouteRedirect.jsx` | Legacy URL redirector | No | All |
| `*` | `Frontend/src/pages/NotFound.jsx` | 404 fallback | No | All |

---

## 5. Detailed Page Breakdown (Verified Core Pages)

> **Note:** For legacy pages whose full JSX was not read during this audit (`AdminManage*.jsx`, `UserModule.jsx`, `UserQuize.jsx`, `UserProgress.jsx`, `UserProfile.jsx`, `UserSettings.jsx`, `UserCertificates.jsx`, `GuestCourseDetail.jsx`, `GuestRoadmapDetail.jsx`), internal layout details beyond route/purpose are marked **Unknown**.

### `/` — `GuestHome.jsx`
- **Purpose:** Primary public landing page introducing PathPilot's multi-stream career guidance value proposition.
- **Layout:** `GuestNavbar` → Full-width Ivory hero (`1.25fr / 0.75fr` split with `<PathPilotGuide size="lg" />`) → White multi-stream 8-item hairline ledger → Soft Cream featured roadmaps (lead + 4-item list) → White 01–04 journey columns → Midnight Navy `#17192B` 3-column contrast band (Resources / AI / Certificates) → Ivory final CTA → `GuestFooter`.
- **Components:** `GuestNavbar`, `GuestFooter`, `PathPilotGuide`, `Reveal`.
- **Data:** `GET /api/paths` (featured roadmaps).
- **Actions:** Navigate to `/workspace/discover` or `/register`, `/career-paths`, `/roadmap/:id`, `/path-finder`, `/resources`, `/features`, `/contact`.
- **States:** Skeleton loading, inline error message, empty fallback text, populated showcase.
- **Responsive:** Stacked single-column mobile, 2–4 column grids on `sm`/`md`/`lg`.

### `/career-paths` — `GuestCareerPath.jsx`
- **Purpose:** Public catalog of published career paths with search & category filter pills.
- **Layout:** `GuestNavbar` → Breadcrumb + header → Category filter strip + search → Path grid → `GuestFooter`.
- **Data:** `GET /api/paths`. Local fallback image regex matching `/assets/*.png`.
- **Actions:** Search (`?q=` initial query param), filter by category, open roadmap details.
- **States:** Loading, error (with retry `attempt` counter), empty/populated.

### `/about` — `GuestAbout.jsx`
- **Purpose:** Brand story + live catalog metrics.
- **Layout:** `GuestNavbar` → Dark `#0d1221` hero → Two-column story section → White 3-column live metrics ledger → `GuestFooter`.
- **Data:** `GET /api/paths` (counts published paths, total phases, total quiz questions).

### `/features` — `GuestFeatures.jsx`
- **Purpose:** How PathPilot works with promotional ambient video.
- **Layout:** `GuestNavbar` → Dark `#0d1221` hero → Split workspace description + `AmbientVideo` (`PathPilot_promotional_video_prod.mp4`) → 3 workflow steps (`01–03`).

### `/contact` — `GuestContact.jsx`
- **Purpose:** Guest contact & course suggestion form.
- **Layout:** `GuestNavbar` → Dark `#0d1221` hero → Two-column form + info sidebar → `GuestFooter`.
- **Data/Action:** `POST /api/auth/contact` with client-side field validation; emerald confirmation panel on success.

### `/resources` & `/workspace/resources` — `ResourceLibraryPage.jsx`
- **Purpose:** Resource library overview (currently displays a "Standalone library is growing" placeholder pointing learners to roadmap stages; backend `/api/resources` exists and is ready to wire up).
- **Components:** `GuestNavbar`/`UserNavbar`, `GuestFooter`/`UserFooter`.

### `/path-finder` & `/workspace/path-finder` — `PathFinder.jsx`
- **Purpose:** 4-question interactive recommender. Currently IT-centric (`web`, `backend`, `data`, `security`, `cloud`, `mobile`, `ai`, `design`) rather than multi-stream.
- **Components:** Dynamically swaps `GuestNavbar`/`GuestFooter` vs `UserNavbar`/`UserFooter` based on `localStorage.token`.

### `/login`, `/register`, `/forgot-password` — `AuthLayout.jsx` + auth pages
- **Purpose:** Authentication & OTP verification flows.
- **Layout:** Split screen (`1.08fr` Midnight Navy `#111426` editorial panel with `<PathPilotGuide />` on desktop, `0.92fr` pure white minimal form column). Mobile shows compact top header + centered form.
- **APIs:** `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/verify-email`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`.
- **States:** Field-level errors, form-level errors, 30-second OTP resend countdown timer, password visibility toggle, success confirmation.

### `/workspace/home` — `UserHome.jsx`
- **Purpose:** Personal career workspace dashboard.
- **Layout:** `UserSidebar` (from `UserLayoutRoute`) + `UserNavbar` → Editorial welcome header (goal/stream) → Active `LearningPlan` or next recommended step banner + `<PathPilotGuide size="sm" />` → 4-item hairline quick-links ledger → Enrolled courses list with progress bars → `UserFooter`.
- **APIs:** `GET /api/user/dashboard`, `GET /api/career/dashboard`.

### `/workspace/onboarding` — `UserOnboarding.jsx`
- **Purpose:** 3-step student profile wizard across all academic streams.
- **APIs:** `GET /api/career/categories`, `GET /api/career/profile`, `PUT /api/career/profile`. Redirects to `/workspace/discover` on save.

### `/workspace/discover` — `UserCareerDiscovery.jsx`
- **Purpose:** AI Career Discovery via Groq + one-click personalized roadmap creation.
- **APIs:** `GET /api/career/categories`, `GET /api/career/profile`, `POST /api/career/discover`, `POST /api/career/roadmap/generate`.

### `/workspace/my-plan` — `UserMyPlan.jsx`
- **Purpose:** View and check off phases in saved `LearningPlan` documents.
- **APIs:** `GET /api/career/roadmaps`, `PATCH /api/career/roadmaps/:id/phase`.

### `/workspace/assistant` — `UserAiAssistant.jsx`
- **Purpose:** Context-aware chat assistant with quick prompts and daily usage badge.
- **APIs:** `POST /api/career/assistant`.

### `/workspace/plans` — `UserPlans.jsx`
- **Purpose:** Free vs Pro (Razorpay **TEST MODE** only) plans, checkout flow, optional dev activation, and daily AI usage breakdown.
- **APIs:** `GET /api/subscriptions/plans`, `GET /api/subscriptions/me`, `POST /api/subscriptions/checkout/order`, `POST /api/subscriptions/checkout/verify`, `POST /api/subscriptions/dev-activate`.

### `/certificate` — `CertificatePage.jsx`
- **Purpose:** Generates and downloads a landscape A4 PDF certificate directly with `jsPDF`.
- **APIs:** `GET /api/auth/profile`.

### `/admin/dashboard` — `AdminDashboard.jsx`
- **Purpose:** Admin overview stats, recent activity, donations summary.
- **Layout:** `AdminSidebar` + sticky top bar (breadcrumb + Create Path CTA + notification bell) + 4 stat cards + activity panels.
- **APIs:** `GET /api/admin/stats`.

### `/admin/career-paths` — `AdminCareerPath.jsx`
- **Purpose:** Career path listing + client-side JSON file picker (max 5 MB) for bulk course import.
- **APIs:** `GET /api/paths`, `POST /api/admin/paths/import`.

### `/admin/ai-quizzes` — `AdminAiQuizGenerator.jsx`
- **Purpose:** 3-tab studio (`Generate Quiz`, `Jobs & Drafts`, `Question Bank`) for Groq MCQ generation, inline editing, single-question regeneration, deletion, and explicit approval/publishing into a `CareerPath` phase.
- **APIs:** `GET /api/career/categories`, `GET /api/paths`, `POST /api/admin/quizzes/generate`, `GET /api/admin/quizzes/jobs`, `PUT /api/admin/quizzes/jobs/:id`, `POST /api/admin/quizzes/jobs/:id/regenerate-question`, `POST /api/admin/quizzes/jobs/:id/publish`, `DELETE /api/admin/quizzes/jobs/:id`, `GET /api/admin/quizzes/bank`.

### `/admin/categories` — `AdminCategories.jsx`
- **Purpose:** Create & delete multi-stream career categories.
- **APIs:** `GET /api/career/categories`, `POST /api/admin/categories`, `DELETE /api/admin/categories/:id`.

---

## 6. User Workflows / Journeys

```mermaid
flowchart LR
  A["/ (GuestHome)"] --> B["/register (OTP)"]
  B --> C["/workspace/home"]
  C --> D["/workspace/onboarding"]
  D --> E["/workspace/discover (Groq AI)"]
  E --> F["/workspace/my-plan"]
  E --> G["/workspace/course/:id"]
  G --> H["/workspace/progress/:id"]
  H --> I["/workspace/quiz"]
  I --> J["/certificate (jsPDF)"]
```

1. **New Student Onboarding → Discovery → Roadmap:**
   `/` → `/register` (`POST /api/auth/register` → OTP → `POST /api/auth/verify-email`) → `/workspace/home` → `/workspace/onboarding` (`PUT /api/career/profile`) → `/workspace/discover` (`POST /api/career/discover`) → click "Build Personalized Roadmap" (`POST /api/career/roadmap/generate`) → `/workspace/my-plan` (`PATCH /api/career/roadmaps/:id/phase`).
2. **Course Enrollment → Learning → Certificate:**
   `/career-paths` or `/workspace/career-paths` → `/workspace/course/:id` → enroll (`POST /api/user/enroll/:pathId`) → `/workspace/progress/:id` → `/workspace/module` → `/workspace/quiz` (`POST /api/user/progress/:pathId/quiz`) → `/certificate` (if `>= 60%` average quiz score).
3. **Admin AI Quiz Generation & Publishing:**
   `/login` (admin) → `/admin/dashboard` → `/admin/ai-quizzes` → configure & `POST /api/admin/quizzes/generate` (saved as `draft`) → edit / regenerate single Q (`POST .../regenerate-question`) → `PUT .../jobs/:id` → confirm & `POST .../publish` → pushed to `CareerPath.phases[phaseIndex].quizzes`.

---

## 7. Shared Components Library

| Component | Path | Purpose / Notes | Used In |
| --- | --- | --- | --- |
| `GuestNavbar` | `components/guest/GuestNavbar.jsx` | Sticky editorial header + `Explore` dropdown + mobile drawer | All public guest pages, `PathFinder`, `ResourceLibraryPage` |
| `GuestFooter` | `components/guest/GuestFooter.jsx` | Midnight navy `#111426` editorial footer | Guest pages |
| `UserNavbar` / `UserFooter` | `components/user/` | Authenticated workspace top/bottom chrome | `UserHome`, `PathFinder`, `ResourceLibraryPage`, user pages |
| `UserSidebar` | `components/user/UserSidebar.jsx` | Sticky desktop sidebar + mobile FAB drawer (`Workspace` & `Account` groups) | `UserLayoutRoute` (all `/workspace/*` routes) |
| `AdminSidebar` | `components/admin/AdminSidebar.jsx` | Sticky desktop sidebar + mobile FAB drawer (`Overview`, `Content Pages`, `System`) | All `/admin/*` pages |
| `AuthLayout` | `components/shared/AuthLayout.jsx` | Split Midnight Navy + White editorial auth shell | `Login`, `Register`, `ForgotPassword` |
| `PathPilotGuide` | `components/shared/PathPilotGuide.jsx` | Reusable stylized vector pilot mascot (`size`, `showOrbit`, `dark`) | `GuestHome`, `AuthLayout`, `UserHome` |
| `BrandLogo` | `components/shared/BrandLogo.jsx` | Logo mark + wordmark (`textClassName`, `tagline`) | Navbars, footers, sidebars, `AuthLayout`, `PathPilotIntro` |
| `ThemeToggle` | `components/shared/ThemeToggle.jsx` | Fixed bottom-right light/dark toggle | `App.jsx` (global) |
| `PathPilotIntro` | `components/shared/PathPilotIntro.jsx` | Full-screen animated intro splash overlay | `App.jsx` (global) |
| `AmbientVideo` | `components/shared/AmbientVideo.jsx` | Looping muted background video (`src`, `poster`, `lazy`) | `GuestFeatures` |
| `Reveal` | `components/shared/Reveal.jsx` | Scroll-triggered reveal wrapper | `GuestHome`, `GuestAbout`, `GuestFeatures` |
| `ProtectedRoute` / `PublicRoute` | `components/guards/` | Client-side role/token redirects using `localStorage` | `userRoutes.jsx`, `adminRoutes.jsx`, `App.jsx` |
| `LegacyRouteRedirect` | `components/shared/LegacyRouteRedirect.jsx` | Maps `/guest/*` → `/*` and `/user/*` → `/workspace/*` | `App.jsx` |

---

## 8. Navigation & Information Architecture
- **Public navbar:** `BrandLogo` · `Explore` dropdown (`Career Paths & Courses`, `Path Finder`, `Free Resource Library`, `How It Works`) · `Roadmaps` · `Resources` · `About` · `Contact` · `Log in` · `Get started` (or `Open Workspace`/`Open Admin` if signed in).
- **Student sidebar (`UserSidebar`):**
  - *Workspace:* Dashboard, Career Profile, AI Discovery, My Learning Plan, AI Assistant, My Roadmaps, Explore Courses, Path Finder, Resources, Certificates.
  - *Account:* Plans & Usage, Suggest a Course, Profile & Settings.
  - *Footer:* Public Website, Sign out.
- **Admin sidebar (`AdminSidebar`):**
  - *Overview:* Dashboard, Career Categories, Career Paths, AI Quiz Generator, Users, Messages & Alerts, My Enrollments.
  - *Content Pages:* Manage Home, About, Features, Resources, Contact, Footer.
  - *System:* Settings.
  - *Footer:* Public Website, Logout.
- **Legacy URL preservation:** `/guest/*` and `/user/*` redirect transparently via `LegacyRouteRedirect`.

---

## 9. Current Design System (as it exists today)
- **Color palette (`Frontend/src/index.css`):**
  - Warm Ivory `#F7F6F0` (`--page-bg`)
  - Soft Cream `#F0EFE8` (`--page-muted`)
  - Pure White `#FFFFFF` (`--page-card`)
  - Deep Midnight Navy `#111426` (`--page-navy`, footer/auth brand panel)
  - Dark Band `#17192B` (`--page-navy-band`, dark contrast sections)
  - PathPilot Violet `#6845ED` (`--color-primary` / `--page-accent`)
  - Primary Dark `#5132c9`
  - Soft Lavender `#EAE5FF` (`--color-sage` / `--page-accent-soft`)
  - Muted Text `#66666D` (`--page-subtle`)
  - Subtle Divider `#DEDED8` (`--page-border`)
  - Warm Orange Accent `#D97852` (`--color-clay` / `--page-orange`)
- **Typography:** `Newsreader` (headings / display serif) + `Inter` (UI / body sans-serif).
- **Reusable CSS classes:** `.btn-primary`, `.btn-secondary`, `.input-modern`, `.auth-input`, `.editorial-kicker`, `.progress-bar`, `.progress-fill`, `.path-card`, `.skeleton`, `.reveal-on-scroll`, `.theme-toggle`, `.pathpilot-intro`.
- **Dark mode:** Yes — controlled via `:root[data-theme="dark"]` and `ThemeToggle.jsx` (persisted in `localStorage['pathpilot-theme']`). Note: `dark` mode uses `!important` overrides on Tailwind utility classes (`bg-white`, `text-gray-900`, etc.) in `index.css`.
- **Icons & media:** Material Icons Round + Font Awesome CDN; brand PNGs/JPEGs in `public/assets/` and `src/assets/`; 2 MP4 promo/intro videos in `src/assets/`; stylized vector mascot `PathPilotGuide.jsx`.

---

## 10. Current UI Problems (Honest Assessment)
1. **Visual split between redesigned & legacy pages:** `GuestHome`, `GuestNavbar`, `GuestFooter`, `AuthLayout`, `UserHome`, and the 7 new PathPilot 2.0 pages use the new warm ivory editorial minimalism, while several older guest pages (`GuestAbout.jsx`, `GuestFeatures.jsx`, `GuestContact.jsx`) still use the older `#0d1221` dark hero banners with `#f0a896` kicker text.
2. **Legacy `PathFinder.jsx` is IT-only:** The 4 hardcoded questions in `Frontend/src/pages/user/PathFinder.jsx` only cover software/IT tags (`web`, `backend`, `data`, `security`, `cloud`, `mobile`, `ai`, `design`), which conflicts with PathPilot's multi-stream positioning.
3. **Standalone `ResourceLibraryPage.jsx` is still a placeholder:** Both `/resources` and `/workspace/resources` show *"Standalone library is growing."* instead of listing the live `/api/resources` catalog.
4. **Heavy dark-mode `!important` overrides:** `Frontend/src/index.css` relies on many `!important` overrides for legacy Tailwind color classes (`bg-gray-50`, `text-slate-900`, etc.).
5. **Double chrome in student workspace:** `UserHome.jsx` renders `UserNavbar` + `UserFooter` *inside* `UserLayoutRoute` (which renders `UserSidebar`), creating slightly nested navigation density on desktop.
6. **Certificate PDF uses forest-green/gold colors:** `CertificatePage.jsx` hardcodes RGB `(36, 70, 56)` (forest green) and `(184, 145, 86)` (gold), which no longer matches PathPilot's Violet + Midnight Navy brand palette.
7. **2D vector mascot instead of real 3D:** `PathPilotGuide.jsx` is clean SVG art, not a true interactive Three.js `.glb` 3D character.
8. **Unused/heavy video assets in bundle:** `PathPilot_promotional_video_prod.mp4` (~2.4 MB) is imported in `GuestFeatures.jsx`, and the main JS chunk is ~598 kB minified (Vite chunk size warning).
9. **Mixed icon systems:** Both Google Material Icons Round *and* Font Awesome 6 CDN are loaded in `index.html`, adding extra network requests.

---

## 11. Constraints (DO NOT BREAK)
- **API contract & `apiFetch`:** All requests go through `apiFetch('/api/...')` in `Frontend/src/api.js`.
- **Auth keys in `localStorage`:** `token`, `userRole`, `userName`, `userEmail`, `rememberedEmail`, `pathpilot-theme` are read directly by `ProtectedRoute`, `PublicRoute`, `GuestNavbar`, `Login`, and `UserSidebar`.
- **Legacy routes:** Keep `/guest/*`, `/user/*` (`LegacyRouteRedirect`), `/course/:title`, and `/workspace/course/:title/learn` functional.
- **Quiz answer format:** `correctAnswer` is stored as exact matching option text (string) on `CareerPath.phases[].quizzes[]`.
- **Razorpay Test Mode safety:** Never place `RAZORPAY_KEY_SECRET` or `GROQ_API_KEY` in `VITE_*` env vars; keep signature verification strictly server-side.
- **SEO indexing:** Keep `/workspace/`, `/admin/`, `/certificate`, and `/api/` disallowed in `Frontend/public/robots.txt`.
- **Role-based authorization:** `ProtectedRoute` is UX only; backend `protect` + `admin` middleware remain authoritative.

---

## 12. Assets & Content
- **Brand marks:** `public/assets/pathpilot-brand-mark.jpeg`, `public/assets/pathpilot.png`, `src/assets/log_pathpilot.jpeg`.
- **Course category images (`public/assets/` & `src/assets/`):** `ai-ml.png`, `androidDev.png`, `backendDev.png`, `cloudEngineer.png`, `cybersecurity.png`, `datascience.png`, `devopsEngineer.png`, `fullstackdev.png`, `gameDev.png`, `uiuxdesigner.png`, `hero.png`.
- **Videos & posters (`src/assets/`):** `PathPilot_brand_intro_video.mp4`, `PathPilot_promotional_video_prod.mp4`, `pathpilot-home-poster.jpg`, `pathpilot-features-poster.jpg`.
- **Branding showcase PNGs (`src/assets/`):** 7 concept/styleboard PNGs (`PathPilot Futuristic Branding Board-4.png`, etc.).
- **Copy tone:** Calm, editorial, student-focused, non-hype. English only (no i18n library detected).

---

## 13. Redesign Notes
- **Highest-priority pages for the next UI pass:**
  1. `ResourceLibraryPage.jsx` — wire to live `GET /api/resources` with search, stream/type filters, verification badges, and save/bookmark toggle.
  2. `PathFinder.jsx` — expand from IT-only tags to all 9 multi-stream categories (or bridge directly to `/workspace/discover`).
  3. `GuestAbout.jsx`, `GuestFeatures.jsx`, `GuestContact.jsx` — align dark `#0d1221` heroes with the new Warm Ivory / `#111426` editorial language.
  4. `CertificatePage.jsx` — update jsPDF palette from forest green/gold to PathPilot Violet `#6845ED` + Midnight Navy `#111426` + Warm Orange `#D97852`.
  5. Legacy admin pages (`AdminDashboard.jsx`, `AdminCareerPath.jsx`, `AdminManageResources.jsx`) — surface live `GET /api/admin/analytics/overview` metrics and connect `AdminManageResources` to `/api/resources`.
- **Highest-leverage shared components:**
  - `UserSidebar.jsx` & `UserNavbar.jsx` (consolidating workspace chrome changes every `/workspace/*` route at once).
  - `AdminSidebar.jsx` (changes every `/admin/*` route at once).
  - `index.css` (single source of truth for palette, spacing, typography, and dark mode).
- **Technical risks for a UI-only redesign:**
  - Removing or renaming `localStorage` keys breaks `ProtectedRoute` / `PublicRoute`.
  - Removing `UserNavbar` from `UserHome.jsx` must be checked across every other `/workspace/*` page to avoid inconsistent headers.
  - ESLint 9 enforces `react-hooks/set-state-in-effect` strictly — avoid calling `setState` synchronously inside `useEffect`.
  - Replacing `PathPilotGuide.jsx` with Three.js/`.glb` will significantly increase bundle size unless lazy-loaded via `React.lazy` + `Suspense`.
