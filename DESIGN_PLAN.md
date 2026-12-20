# DESIGN_PLAN.md — PathPilot: "The Flight Plan" UI Redesign

> **Phase 0 Deliverable.** No source files were modified to produce this plan. Implementation begins in Phase 1 after your **"go"**.
> Anchored to `PROJECT_UI_AUDIT.md` (Section 11 constraints treated as law).

---

## 1. Concept Interpretation — "The Flight Plan"

PathPilot guides students across **all educational streams** from uncertainty to a clear, executable career route.

- **Visual metaphor:** Aviation sectional charts, cartography, and a calm pilot's cockpit.
- **Recurring visual motifs:** Hairline dashed route lines, circular waypoint nodes (empty = upcoming, signal-orange filled = active/completed), mono coordinate labels (e.g., `ROUTE · 01 / 04`, `ALT 60%`), compass ticks, and crisp border rules.
- **Tone:** Calm, trustworthy, studio-crafted — credible to both students and parents. Zero hype, zero purple-to-blue gradients, zero glowing blobs, zero emojis as icons, zero fake testimonials or invented stats.
- **Primary conversion:** Every public page gently guides toward **Register / Start Discovery** or **Browse Roadmaps**.

---

## 2. Final Design Tokens (`Frontend/src/index.css`)

Single source of truth via Tailwind v4 `@theme` + semantic CSS custom properties. **All legacy `:root[data-theme="dark"]` `!important` utility overrides will be removed** and replaced with token-backed classes.

### Light Theme (default)
| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#F4F1EA` | Page canvas (warm printed paper) |
| `--paper-2` | `#EAE6DB` | Muted alternating bands |
| `--surface` | `#FFFFFF` | Raised surfaces (sparingly) |
| `--ink` | `#0E1220` | Primary text & dark contrast sections |
| `--ink-2` | `#1A2036` | Elevated dark surfaces |
| `--ink-soft` | `#5B6070` | Secondary / supporting copy |
| `--line` | `#D9D4C6` | 1px hairline borders & dividers |
| `--signal` | `#FF6A2B` | **Primary action color** (CTAs, active route, key numerals) |
| `--signal-deep` | `#E24F12` | Primary hover/active |
| `--brand` | `#5B3DF0` | Secondary accent ONLY (small highlights, links, focus rings — never gradients/big fills) |
| `--success` | `#1F9D6B` | Verified / completed / passed |
| `--warn` | `#E0A100` | Draft / test-mode notices |
| `--danger` | `#D6323A` | Errors / destructive actions |

### Dark Theme (`:root[data-theme="dark"]`)
| Token | Value |
| --- | --- |
| `--paper` | `#0A0D18` |
| `--paper-2` | `#11162A` |
| `--surface` | `#151B31` |
| `--ink` | `#F4F1EA` |
| `--ink-2` | `#EAE6DB` |
| `--ink-soft` | `#9CA3B5` |
| `--line` | `#232A45` |
| `--signal` | `#FF6A2B` (unchanged) |
| `--brand` | `#7B61FF` |

### Compatibility Aliasing
To avoid breaking untouched legacy pages during phased rollout, keep temporary variable aliases pointing to the new tokens until Phase 7 completes:
- `--page-bg: var(--paper)`
- `--page-muted: var(--paper-2)`
- `--page-card: var(--surface)`
- `--page-fg: var(--ink)`
- `--page-subtle: var(--ink-soft)`
- `--page-border: var(--line)`

### Shape, Elevation & Texture
- **Radii:** `4px` inputs/chips · `10px` cards · `999px` tags/pills only (no blanket `rounded-2xl`).
- **Shadows:** Soft warm layered paper shadows (`0 1px 2px rgb(14 18 32 / 0.04), 0 12px 32px rgb(14 18 32 / 0.06)`).
- **Grain:** Subtle SVG `<feTurbulence>` noise overlay at `opacity: 0.035` (`pointer-events-none`) on paper bands.

---

## 3. Typography (`Frontend/index.html` + `@theme`)

Replacing `Inter` + `Newsreader` with:
- **Display:** `Bricolage Grotesque` (700/800) — tight tracking (`-0.03em`), line-height `0.95–1.05`, hero `clamp(2.8rem, 7vw, 6.5rem)`. Preloaded via Google Fonts with `display=swap`.
- **Accent Serif (emphasis words only):** `Instrument Serif` italic — 1–2 words per headline.
- **Body / UI:** `Instrument Sans` (400/500/600) — `16–17px`, line-height `1.6`.
- **Labels / Data:** `DM Mono` (400/500) — uppercase `11–12px`, `letter-spacing: 0.08em` (kickers, coordinates, step numbers, tags, certificate IDs).
- **Fallbacks:** System grotesque / Georgia / ui-monospace stacks if external fonts fail.

---

## 4. Icons
- **Remove** Google Material Icons Round CDN and Font Awesome 6 CDN from `Frontend/index.html`.
- **Install** `lucide-react` (tree-shaken, `strokeWidth={1.5}`, consistent sizing).
- Migrate all `<span className="material-icons-round">` usages across navbars, sidebars, UI kit, and pages in each respective phase (with a quick audit grep before Phase 8 closes so zero broken icon ligatures remain).

---

## 5. Motion Plan
Packages to install (checking React 19 compatibility):
- `lenis` — smooth scroll on public/marketing pages ONLY (disabled inside `/workspace/*`, `/admin/*`, and when `prefers-reduced-motion: reduce`).
- `motion` — component & route transitions (fade + 12px rise, `cubic-bezier(0.22, 1, 0.36, 1)`, 300–700ms, no bouncy springs).
- `gsap` (`ScrollTrigger`) — ONLY for signature Home page scroll sequences (SVG route-line `stroke-dashoffset` draw + active waypoint lighting + subtle offset frame parallax).

Key motion primitives:
- `Reveal.jsx` upgraded: masked line reveal for headlines + fade/translate for content blocks.
- Subtle magnetic hover (`6–8px`) + sliding arrow on primary `Button`.
- Reduced-motion media query disables Lenis, 3D auto-rotation, parallax, and route draw delays.

---

## 6. 3D Plan (`@react-three/fiber` v9 + `@react-three/drei` + `three`)

**Two restrained 3D moments only — procedural geometry, zero `.glb` downloads:**
1. **Home Hero (`components/three/FlightRouteScene.jsx`):**
   - Procedural glossy spline ribbon curving through space with matte `--ink` body + `--signal` (`#FF6A2B`) emissive waypoint spheres + small low-poly paper-plane craft moving along the spline tied to scroll progress.
   - Subtle mouse parallax (`±6°` max), soft studio lights (no heavy HDRI > 200kB).
2. **Small Compass (`components/three/CompassDial.jsx`):**
   - Used only on `AuthLayout` left panel and `PathPilotIntro` splash (shortened to `< 1.8s`, once per session via `sessionStorage`, skippable).

**Performance & Fallback Rules:**
- Baseline JS chunk from last build: `index-*.js` = **598.40 kB** (gzip 142.58 kB), `jspdf` = 399.33 kB.
- Loaded strictly via `React.lazy` + `Suspense`.
- Dedicated Vite `manualChunks` separating `three` / `@react-three/*` so mobile and non-3D routes never download it.
- Disabled automatically when: viewport `< 768px`, `prefers-reduced-motion: reduce`, or `navigator.connection?.saveData === true` → renders static crisp SVG/route fallback (`PathPilotGuide` / vector route graphic).
- `dpr={[1, 1.75]}`, `frameloop="demand"` when off-screen (`IntersectionObserver`), explicit geometry/material disposal on unmount, `< 30k` triangles.

---

## 7. Phased File Change List

- **Phase 1 — Foundation & UI Kit**
  - `Frontend/package.json` (add `lucide-react`, `lenis`, `motion`, `gsap`, `three`, `@react-three/fiber`, `@react-three/drei`)
  - `Frontend/vite.config.js` (`manualChunks` for `three-vendor`)
  - `Frontend/index.html` (new Google Fonts, remove Material Icons & Font Awesome CDNs)
  - `Frontend/src/index.css` (new tokens, remove `!important` dark-mode overrides, paper grain overlay, base rules)
  - Create `Frontend/src/components/ui/`: `Button.jsx`, `Input.jsx`, `Tag.jsx`, `Card.jsx`, `SectionHeader.jsx`, `Stat.jsx`, `Tabs.jsx`, `Modal.jsx`, `Toast.jsx`, `Skeleton.jsx`, `ProgressRoute.jsx`, `EmptyState.jsx`, `Table.jsx`, `index.js`
- **Phase 2 — Chrome & Transitions**
  - `Frontend/src/components/guest/GuestNavbar.jsx` (scroll-aware bar, Explore mega-panel, full-screen staggered mobile menu)
  - `Frontend/src/components/guest/GuestFooter.jsx` (dark ink, giant clipped `PathPilot` wordmark, mono coordinates)
  - `Frontend/src/components/user/UserSidebar.jsx` (collapsible icon rail + signal route dot)
  - `Frontend/src/components/user/UserNavbar.jsx` & `UserFooter.jsx` (slim single-bar top chrome, profile menu with ThemeToggle, minimal 1-line footer)
  - `Frontend/src/components/admin/AdminSidebar.jsx` (utilitarian dense rail)
  - `Frontend/src/components/shared/ThemeToggle.jsx`, `PathPilotIntro.jsx`, `Reveal.jsx`, `PageTransition.jsx` (new), `SmoothScroll.jsx` (new), `App.jsx`
- **Phase 3 — Flagship Home + 3D Scene**
  - Create `Frontend/src/components/three/FlightRouteScene.jsx`, `RouteFallbackSvg.jsx`
  - Rewrite `Frontend/src/pages/guest/GuestHome.jsx` (100vh hero, typographic stream index w/ hover preview, sticky/asymmetric featured roadmaps, GSAP scroll-drawn 4-step route, real HTML workspace product peeks, asymmetric dark band, full-bleed signal/ink CTA)
- **Phase 4 — Other Public Pages**
  - `GuestCareerPath.jsx` (sticky filter rail, asymmetric grid, duotone images, mini route preview)
  - `GuestRoadmapDetail.jsx`, `GuestCourseDetail.jsx` (sticky summary + expandable vertical waypoint route)
  - `GuestAbout.jsx`, `GuestFeatures.jsx`, `GuestContact.jsx` (retire `#0d1221` banners; light paper editorial layouts)
  - `components/resources/ResourceLibraryPage.jsx` (replace placeholder; wire live `GET /api/resources` editorial list w/ search, stream/type filters, verified mark)
  - `pages/user/PathFinder.jsx` (expand to multi-stream categories, full-screen step flow, route progress, bridge to `/workspace/discover`)
  - `pages/NotFound.jsx` ("Off route" page)
- **Phase 5 — Auth Pages**
  - `components/three/CompassDial.jsx`
  - `components/shared/AuthLayout.jsx` (ink left panel w/ small 3D compass or SVG fallback; paper right panel)
  - `pages/auth/Login.jsx`, `Register.jsx`, `ForgotPassword.jsx` (underline inputs, 6-box OTP with auto-advance + paste, keep 30s timer & all logic intact)
- **Phase 6 — Student Workspace & Certificate PDF**
  - `UserHome.jsx`, `UserOnboarding.jsx`, `UserCareerDiscovery.jsx`, `UserMyPlan.jsx`, `UserAiAssistant.jsx`, `UserPlans.jsx`
  - `UserCourseDetail.jsx`, `UserEnroll.jsx`, `UserProgress.jsx`, `UserModule.jsx`, `UserQuize.jsx`, `UserCourse.jsx`, `UserRoadmaps.jsx`, `UserEditPath.jsx`, `UserCareerPath.jsx`, `UserCertificates.jsx`, `UserProfile.jsx`, `UserSettings.jsx`, `UserAbout.jsx`, `UserFeatures.jsx`, `UserContact.jsx`
  - `CertificatePage.jsx` (restyle jsPDF to Paper + Ink + Signal Orange + serif name + mono certificate ID + route-line ornament)
- **Phase 7 — Admin Suite**
  - `AdminDashboard.jsx`, `AdminCareerPath.jsx`, `AdminAiQuizGenerator.jsx`, `AdminUsers.jsx`, `AdminCategories.jsx`, `AdminCreatePath.jsx`, `AdminEditPath.jsx`, `AdminCourses.jsx`, `AdminAddUser.jsx`, `AdminUserGroup.jsx`, `AdminNotifications.jsx`, `AdminSettings.jsx`, plus `AdminManage*.jsx`
- **Phase 8 — QA & Bundle Audit**
  - Full ESLint check, production build + before/after chunk table, icon-migration grep (0 leftover `material-icons-round`), responsive check (`360/390/768/1024/1440`), dark-mode & reduced-motion audit, list of any unverified files.

---

## 8. Risks & Mitigations
1. **React 19 peer dependency conflicts:** `@react-three/fiber` v9 supports React 19; verify `npm install` peer deps cleanly (if `@react-three/drei` has a peer warning, pin compatible versions rather than forcing broken upgrades).
2. **Material Icons removal:** Removing the CDN in Phase 1 will temporarily turn un-migrated `<span className="material-icons-round">` tags into plain text until each page is touched. **Mitigation:** Keep a temporary fallback or migrate all `material-icons-round` usages systematically right when removing the CDN, OR remove the CDN at the end of Phase 7 once all usages are replaced (recommended to keep every intermediate phase visually clean and buildable!).
3. **Double-chrome refactor (`UserNavbar` vs `UserSidebar`):** Check every `/workspace/*` page before removing any wrapper header so no page loses its top bar.
4. **ESLint 9 `react-hooks/set-state-in-effect`:** Always use async callbacks or AbortController `.then()` patterns inside `useEffect`, never synchronous `setState`.
5. **Untouched backend & auth invariants:** Zero edits to `backend/`, `apiFetch`, `ProtectedRoute`, `PublicRoute`, `LegacyRouteRedirect`, `localStorage` keys, or `robots.txt`.

---

Ready when you are — reply **"go"** (or note any adjustments) to begin **Phase 1**.
