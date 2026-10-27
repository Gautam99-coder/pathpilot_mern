# PathPilot Project Brief

Use this file as context when asking an AI assistant to change this project. Read the relevant source files before making changes; this brief is a map, not a substitute for the implementation.

## What the project is

PathPilot is a learning and career roadmap website. Visitors can browse paths and resources. Signed-in learners can enroll, study phases, take quizzes, track progress, and view certificates. Admins manage users and learning paths.

## Stack and layout

- **Frontend:** React 19, Vite 8, React Router 7, Tailwind CSS 4. Source is in `Frontend/src`.
- **Backend:** Node.js ES modules, Express 5, Mongoose 9. Source is in `backend`.
- **Database:** MongoDB via Mongoose. Connection string is read from `backend/.env` as `MONGODB_URI`.
- **Authentication:** JWT bearer tokens. `backend/middleware/authMiddleware.js` exports `protect` and `admin`.
- **Email:** Nodemailer/Gmail; environment variables include `EMAIL_USER` and `EMAIL_PASS`.
- **Payments:** Razorpay code reads `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
- **Never put secret values in this file, source control, prompts, or logs.** Consult `backend/.env` locally; do not copy it.

## Important folders and files

- `Frontend/src/App.jsx`: application router composition.
- `Frontend/src/routes/guestRoutes.jsx`: public pages.
- `Frontend/src/routes/userRoutes.jsx`: learner pages protected by `ProtectedRoute`.
- `Frontend/src/routes/adminRoutes.jsx`: admin pages protected by `ProtectedRoute`.
- `Frontend/src/components/guards/ProtectedRoute.jsx`: client-side route guard; backend authorization is still required.
- `Frontend/src/pages/admin/AdminCareerPath.jsx`: admin career path listing and JSON course import interface.
- `Frontend/src/pages/admin/AdminCreatePath.jsx`: create a learning path and phases/quizzes.
- `Frontend/src/pages/admin/AdminEditPath.jsx`: edit an existing path and quizzes.
- `Frontend/src/pages/user/`: learner dashboard, course, phase, quiz, progress, and certificate pages.
- `backend/server.js`: Express setup, API mount points, Mongo connection, and server startup.
- `backend/routes/`: auth, admin, user, and public learning path routes.
- `backend/controllers/`: route handlers.
- `backend/models/`: Mongoose schemas.
- `pathbuilder_25_course_seed.json`: sample import catalog with 25 courses. Review its actual contents before changing import assumptions.

## Data model and API conventions

- `CareerPath` (`backend/models/CareerPath.js`) is the course/roadmap document. It contains `title`, normalized unique `titleKey`, `description`, `image`, `category`, `phases`, optional `metadata`, and ratings.
- A phase contains `title`, optional `description` and `content`, `files`, `links`, and `quizzes`.
- A quiz has a question, option strings, and `correctAnswer`. Current authoring/import flows store the **matching option text**. Learner quiz code retains compatibility with older numeric/index values.
- `Enrollment` (`backend/models/Enrollment.js`) links a user to a CareerPath and stores phase completion, quiz scores, progress, and certificate award state.
- Public path APIs are mounted at `/api/paths`. Admin APIs are mounted at `/api/admin`; `router.use(protect, admin)` applies to every admin endpoint in `backend/routes/adminRoutes.js`.
- Learner APIs are mounted at `/api/user` and protected with `protect`.
- Admin/frontend fetch requests generally attach `Authorization: Bearer ${localStorage.getItem('token')}`.
- Course seed numeric `correctAnswer` indexes must be converted to the corresponding option text when saved. Seed `videoUrl` maps to a phase learning resource link; preserve other provided fields rather than silently dropping them.
- Images should be validated HTTPS URLs or managed through a configured storage service. Do not store large base64 data URLs in MongoDB.

## Current product flows

1. Signup sends an email OTP; users verify before login. An unverified address can retry signup; a verified address must use login.
2. Admins create/edit paths and can import selected courses from JSON in **Admin → Career Paths**.
3. Learners browse paths, enroll, open phase learning material, complete quizzes, and track course progress.
4. Eligible learners can view/download a PDF certificate from `Frontend/src/pages/user/CertificatePage.jsx`. It is generated directly with jsPDF to avoid blank browser screenshot exports. The current PDF uses typed names for Gautam (owner) and the PathPilot Course Provider Team; it does not contain a handwritten signature image.

## Local development

Install dependencies if needed, configure `backend/.env` (never commit it), and run MongoDB.

```powershell
cd backend
npm install
npm run dev
```

In another terminal:

```powershell
cd Frontend
npm install
npm run dev
```

Other useful commands:

```powershell
# Backend tests
cd backend
npm test

# Frontend production build
cd Frontend
npm run build

# Frontend lint
cd Frontend
npm run lint
```

The frontend may report pre-existing lint errors in untouched pages. Run ESLint on changed files as well as the production build and relevant backend tests.

## Known considerations and follow-up work

- Some legacy guest/user pages may still contain hardcoded copy or sample behavior. Before making a page dynamic, identify the correct existing API/model and preserve its route and role behavior.
- `GuestCourseDetail.jsx` looks up a path by title through the public paths API to preserve the existing `/guest/course/:title` URL. Prefer ID-based routes for new links and avoid breaking existing links without a migration/fallback.
- `UserModule.jsx` should show only the learning resources stored for its phase; do not add unrelated fallback documents or videos.
- Certificate eligibility is currently calculated in both frontend and backend-related flows. Keep these rules consistent and avoid trusting a client-submitted score as authoritative without server-side verification.
- MongoDB is configured by `backend/server.js`; verify deployment topology and index state before relying on new indexes or multi-document transactions.
- Existing app pages and API responses may use inconsistent naming/legacy field shapes. Inspect real schemas and callers before changing them.

## Instructions for future AI changes

1. Inspect the target component, route, controller, model, and real callers before editing.
2. Keep backend authorization authoritative; hiding a UI action is not access control.
3. Preserve existing course records, routes, and user-facing behavior unless the request explicitly asks for a migration.
4. Validate untrusted input on the server and provide useful frontend loading, empty, success, and error states.
5. Do not invent API routes, schema fields, storage services, environment variables, or business rules. Confirm them in the repository first.
6. For schema changes, explain compatibility and any required index/data migration.
7. Do not inspect, print, or expose `.env` secrets. Never commit credentials or generated private user data.
8. After changes, report files changed and verification performed. Do not claim a database-backed flow was tested unless it was exercised against a suitable local database.
