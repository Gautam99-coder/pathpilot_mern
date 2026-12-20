# PathPilot 2.0 — Implementation & Deployment Guide

> **Note:** No secrets or `.env` values are included in this document. Configure all secrets in `backend/.env` locally or in your hosting provider's environment variables.

## 1. Summary of Changes

### Multi-Stream Student Experience
- **Student Onboarding** (`/workspace/onboarding`): Progressive 3-step profile capturing education level, current qualification, academic stream (Technology, Medical, Commerce, Science, Arts, Design, Business, Government Exams, Other), subjects, interests, skills, experience level, career goal, study time, and target timeline.
- **AI Career Discovery** (`/workspace/discover`): Uses Groq to surface career recommendations grounded in PathPilot's multi-stream catalog, showing overview, required qualifications, skills, entrance exams, next steps, and one-click roadmap generation. Never invents official eligibility dates/cutoffs.
- **Personalized Learning Plan** (`/workspace/my-plan`): Stores structured `LearningPlan` roadmaps in MongoDB anchored to existing `CareerPath` templates and verified `Resource` items. Supports phase-by-phase completion tracking.
- **AI Career Assistant** (`/workspace/assistant`): Context-aware assistant using the student's `CareerProfile` and active `LearningPlan`, with per-plan daily usage limits and rate limiting.
- **Plans & Usage** (`/workspace/plans`): Free vs Pro feature comparison, live daily AI usage meter, **Razorpay Test Mode** checkout, and dev-only test activation button (disabled in production).

### Admin AI Quiz Generator & Management
- **AI Quiz Generator & Question Bank** (`/admin/ai-quizzes`):
  - Select category/stream, optional career path & phase, topic, difficulty (`Easy` / `Medium` / `Hard`), and count (1–20).
  - Backend requests structured MCQs from Groq, validates 4 distinct options and exact `correctAnswer` text match, deduplicates against batch + existing phase quizzes, and saves **always as `draft`** (never auto-published).
  - Editable draft preview: edit question text, options, correct answer, explanation; regenerate any single question; delete unwanted questions; approve & publish directly into the target `CareerPath` phase.
  - Filterable Question Bank tab for published questions.
- **Career Categories Management** (`/admin/categories`): Manage multi-stream academic categories.
- **Resource Library API** (`/api/resources`): Curated free resources with `verificationStatus` (`pending` / `verified` / `rejected`), search, stream/category/type filters, pagination, and admin verification endpoints.
- **Admin Analytics Endpoint** (`GET /api/admin/analytics/overview`): AI usage counts, draft/published quiz job counts, resource verification counts, active Pro subscriptions, and test-mode revenue.

### Security & Reliability Upgrades
- **Timing-safe HMAC SHA256 verification** (`crypto.timingSafeEqual`) and **idempotency** for both Razorpay donation and subscription payment verification (`backend/utils/razorpayUtils.js`).
- **Raw-body webhook verification** at `POST /api/webhooks/razorpay`.
- **`PAYMENT_MODE=test` guard**: Blocks `rzp_live_` keys while in test mode and disables live charges unless explicitly opted in.
- **Dev Pro activation guard**: `POST /api/subscriptions/dev-activate` returns `403` in production or whenever `ALLOW_DEV_PRO_ACTIVATION !== 'true'`.
- **Admin authorization**: `admin` middleware now returns `403 Forbidden` (instead of `401`) for authenticated non-admins.
- **Guarded `seedAdmin`**: Disabled in production unless `ALLOW_ADMIN_SEED=true`, requires `ADMIN_SEED_PASSWORD` (min 8 chars) and optional `x-seed-secret`.
- **Debug route restricted**: `GET /api/debug-users` is disabled in production and requires `protect, admin` in development.
- **Security headers & CORS**: Added `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and configurable `CORS_ORIGINS`.
- **AI rate limiting & daily quotas** (`backend/middleware/rateLimitMiddleware.js`).

## 2. Database Models (Additive / Non-Destructive)

Existing `User`, `CareerPath`, `Enrollment`, `Contact`, `Donation`, `Notification`, and `OTP` collections remain intact.
- **Added fields on `CareerPath`**: `stream`, `status` (default `'published'`), and `quizzes[].explanation`, `quizzes[].difficulty`, `quizzes[].topicTags`.
- **New models**:
  - `CareerProfile` (`backend/models/CareerProfile.js`)
  - `LearningPlan` (`backend/models/LearningPlan.js`)
  - `Resource` (`backend/models/Resource.js`)
  - `QuizGenerationJob` (`backend/models/QuizGenerationJob.js`)
  - `Subscription` (`backend/models/Subscription.js`)
  - `AiUsage` (`backend/models/AiUsage.js`)
  - `CareerCategory` (`backend/models/CareerCategory.js`)

## 3. Environment Variables (Names Only)

### Required Backend Variables
- `MONGODB_URI`
- `JWT_SECRET`

### Groq AI
- `GROQ_API_KEY`
- `GROQ_MODEL` (optional, default: `openai/gpt-oss-120b`)

### Razorpay (TEST MODE)
- `PAYMENT_MODE=test`
- `RAZORPAY_KEY_ID` (use `rzp_test_...`)
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET` (required for `POST /api/webhooks/razorpay`)
- `ALLOW_DEV_PRO_ACTIVATION=false` (set `true` only locally when testing without Razorpay keys)

### Security / Production
- `CORS_ORIGINS` (comma-separated frontend URLs)
- `ALLOW_ADMIN_SEED=false`
- `ADMIN_SEED_EMAIL`
- `ADMIN_SEED_PASSWORD`
- `ADMIN_SEED_SECRET`

### Frontend
- `VITE_API_URL` (deployed backend URL in production; leave unset locally to use Vite proxy)
- `API_PROXY_TARGET` (optional local proxy override, default `http://127.0.0.1:5005`)

> Never put `RAZORPAY_KEY_SECRET`, `GROQ_API_KEY`, `JWT_SECRET`, or `MONGODB_URI` in any `VITE_` variable.

## 4. Razorpay Test Mode Testing Instructions

1. Create/login to your Razorpay Dashboard and switch the toggle to **Test Mode**.
2. Generate a **Test Key ID** (`rzp_test_...`) and **Test Key Secret**; add them to `backend/.env` with `PAYMENT_MODE=test`.
3. Restart the backend and navigate to `/workspace/plans`.
4. Click **Try Pro with Razorpay Test Mode**.
5. Complete checkout using Razorpay's official test card/UPI details (no real money is charged).
6. Verify the backend calls `POST /api/subscriptions/checkout/verify` and updates `Subscription` to `plan: "pro"`, `paymentMode: "test"`, `status: "active"`.
7. **Idempotency check:** Re-submit the same `orderId`, `paymentId`, and `signature` — response should return `alreadyProcessed: true` without duplicating activation.

## 5. Groq Testing Instructions

1. Add a valid `GROQ_API_KEY` to `backend/.env` and restart the backend.
2. **Student flow:** Log in → `/workspace/onboarding` → save profile → `/workspace/discover` → click **Discover Career Options** → click **Build Personalized Roadmap** → track phases on `/workspace/my-plan` → chat on `/workspace/assistant`.
3. **Admin quiz flow:** Log in as admin → `/admin/ai-quizzes` → pick stream/career path/phase/topic/difficulty/count → click **Generate Draft Questions** → edit/regenerate/delete → click **Approve & Publish**.

## 6. Postman Test Cases

Set `{{baseUrl}}` = `http://localhost:5005`, `{{userToken}}`, `{{adminToken}}`.

1. `GET {{baseUrl}}/api/career/categories` → `200`, returns multi-stream categories.
2. `PUT {{baseUrl}}/api/career/profile` (Bearer `{{userToken}}`) → `200`, saves onboarding profile.
3. `POST {{baseUrl}}/api/career/discover` (Bearer `{{userToken}}`) → `200` (with `GROQ_API_KEY`) or `503` (missing key).
4. `POST {{baseUrl}}/api/admin/quizzes/generate` (Bearer `{{userToken}}`) → `403 Forbidden`.
5. `POST {{baseUrl}}/api/admin/quizzes/generate` (Bearer `{{adminToken}}`) → `201`, creates `status: "draft"` job.
6. `POST {{baseUrl}}/api/admin/quizzes/jobs/:id/publish` (Bearer `{{adminToken}}`) → `200`, pushes validated MCQs into target `CareerPath` phase.
7. `GET {{baseUrl}}/api/subscriptions/plans` → `200`, shows `paymentMode: "test"`.
8. `POST {{baseUrl}}/api/subscriptions/checkout/verify` with invalid signature → `400 Payment signature verification failed`.
9. `GET {{baseUrl}}/api/admin/analytics/overview` (Bearer `{{adminToken}}`) → `200`, AI/quiz/resource/test-payment metrics.
10. `GET {{baseUrl}}/api/resources?stream=Commerce%20%26%20Finance&page=1&limit=10` → `200`, paginated published resources.

## 7. Deployment Checklist

1. Set `NODE_ENV=production` on the backend host (disables `/api/debug-users`, `seedAdmin`, and `dev-activate`).
2. Configure `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS`, email credentials, `GROQ_API_KEY`, and Razorpay variables (`PAYMENT_MODE=test` until live verification is complete).
3. Build frontend with `VITE_API_URL` pointing to the deployed backend URL: `cd Frontend && npm run build`.
4. Verify health endpoint `GET /` returns `PathPilot Backend API is running`.
5. When eventually switching to Razorpay Live Mode: pass KYC in Razorpay, generate `rzp_live_` keys, set `PAYMENT_MODE=live` and `ALLOW_LIVE_PAYMENTS=true`, configure the live webhook URL (`POST /api/webhooks/razorpay`) and `RAZORPAY_WEBHOOK_SECRET`, and run a small controlled live test.

## 8. Remaining Limitations / Notes

- **Live DB & live APIs not exercised in this automated run:** Unit tests run cleanly (`node --test`), and the Vite production bundle is verified, but live MongoDB Atlas, live Groq API calls, and live Razorpay Test Mode checkout require your real `.env` keys.
- **Rate limiter & user cache are in-memory:** Suitable for a single backend instance; switch to Redis if scaling horizontally.
- **Existing `AdminManageResources.jsx` & `UserHome.jsx`:** Existing pages remain intact and working; you can progressively bind `AdminManageResources` to `/api/resources` as you migrate any legacy static resource lists.
