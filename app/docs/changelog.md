# App Changelog

Track all app-side changes by phase and date.

## Format

For each update, use:

- `Date`
- `Phase`
- `Added`
- `Changed`
- `Fixed`
- `Notes`

---

## Unreleased

### 2026-03-02 — Phase 2 (Completion Pass)

#### Added
- Engagement and streak tracking service (`engagementService`) with localStorage persistence and daily activity recording.
- User settings service (`userSettingsService`) with persisted profile, preferences, notifications, and privacy controls.
- Content abstraction service (`contentService`) to decouple course/lesson content retrieval from page rendering.
- Real `Profile` page (`/profile`) with:
  - user details + visibility
  - XP/level/streak summary
  - credential preview by completed tracks
  - achievements preview
  - completed courses listing
- Real `Public Profile` page (`/profile/[username]`) with credential/achievement showcase.
- Real `Settings` page (`/settings`) with editable profile/preferences/notification/privacy controls and save flow.

#### Changed
- Lesson challenge engine upgraded from single keyword checks to multi-test-case evaluation with:
  - per-test pass/fail output
  - output panel
  - reset code action
  - test-gated completion for challenge lessons
- Sidebar and dashboard streak values now use live tracked streak data instead of static placeholders.
- Course detail and lesson flows now record daily engagement activity on enroll/complete actions.
- Phase 2 pages now consume i18n labels through `messages.phase2` instead of hardcoded UI copy.

#### Fixed
- Removed remaining static streak text and replaced with dynamic localized unit labels.

#### Notes
- Phase 2 now has functional course progression, challenge validation UX, profile/settings surfaces, and persistent local user state.

### 2026-03-02 — Phase 2 (Core Learning Flows)

#### Added
- Mock course domain model and dataset:
  - Course, module, lesson, and progress types
  - Seed course catalog across multiple tracks and difficulty levels
- Service layer for learning flows:
  - `courseService` for catalog/detail/lesson access
  - `learningProgressService` with localStorage-backed enrollment and lesson completion
- New course UI component:
  - Reusable `CourseCard` with metadata and progress bar
- Full `Course Catalog and Discovery` page (`/courses`):
  - Search, filters, sorting
  - Loading, empty, and error states
  - Progress-aware course cards
- Full `Course Detail` page (`/courses/[slug]`):
  - Course hero metadata
  - Enrollment action
  - Module + lesson listing with completion markers
- Full `Lesson Workspace v1` (`/courses/[slug]/lessons/[id]`):
  - Split content/workspace layout
  - Starter code editor textarea
  - Run-tests simulation with pass/fail feedback
  - Mark-complete action
  - Previous/next lesson navigation
- Real `Dashboard` progress surface (`/dashboard`):
  - XP, level, and streak summary cards
  - Level progress bar
  - Enrolled courses list with continue links

#### Changed
- Replaced Phase 1 placeholders for `/courses`, `/courses/[slug]`, `/courses/[slug]/lessons/[id]`, and `/dashboard` with functional page implementations.

#### Fixed
- N/A

#### Notes
- Production build in this sandbox fails due blocked outbound font fetch (`next/font` Geist/Geist Mono). Local or CI environment with internet access should resolve this.

### 2026-03-02 — Phase 1 (Navigation Behavior Polish)

#### Added
- Mobile navigation drawer in header with route links, locale switcher, and wallet controls.
- Header menu toggle with open/close states.

#### Changed
- Header navigation now highlights the active route.
- Sidebar links now highlight the active route.
- Sidebar remains collapsed on smaller breakpoints while mobile drawer handles navigation.

#### Fixed
- N/A

#### Notes
- Landing (`/`) remains header-only; sidebar is visible only on app/workspace routes.

### 2026-03-02 — Phase 1 (Landing Page V1)

#### Added
- Full landing page v1 structure with production-oriented sections:
  - Hero with primary/secondary CTAs
  - Trust metrics strip
  - Learning paths grid
  - How-it-works flow
  - Featured courses cards
  - Gamification preview block
  - On-chain credential proof block
  - Final conversion CTA

#### Changed
- Landing content model expanded in i18n message schema with typed section data.
- Localized landing copy and structured content for `en`, `pt-BR`, and `es`.
- Landing no longer uses placeholder-only content; now aligned to bounty direction.

#### Fixed
- Removed remaining hardcoded landing step label by adding locale-backed key.

#### Notes
- This is V1 content and layout; visual refinements and motion polish can be layered in after core page implementations.

### 2026-03-02 — Phase 1 (Wallet Onboarding Baseline)

#### Added
- Solana wallet adapter integration for app shell:
  - `@solana/wallet-adapter-react`
  - `@solana/wallet-adapter-react-ui`
  - `@solana/wallet-adapter-wallets`
  - `@solana/web3.js`
- Wallet provider stack with devnet fallback endpoint:
  - `ConnectionProvider`
  - `WalletProvider` (`autoConnect`)
  - `WalletModalProvider`
- Phantom + Solflare adapters enabled.

#### Changed
- Header wallet action replaced with real connect/disconnect behavior.
- Connected wallet state now shows a shortened address.
- Wallet adapter UI global styles loaded in root layout.
- New i18n labels for wallet states (connect/connecting/disconnect).

#### Fixed
- N/A

#### Notes
- Backend-signed flows are still pending; this step covers wallet session baseline for frontend flows.

### 2026-03-02 — Phase 1 (i18n Foundation)

#### Added
- Lightweight i18n system with locale provider and typed message dictionaries for:
  - `en`
  - `pt-BR`
  - `es`
- Header language selector with persisted locale in local storage.
- Shared translation messages for:
  - App header
  - Sidebar
  - Footer
  - Landing page
  - Common route CTA labels

#### Changed
- Shell components now consume i18n messages instead of hard-coded UI strings.
- Landing page content is fully externalized to message dictionaries.
- Document language attribute updates dynamically with selected locale.

#### Fixed
- Adjusted i18n provider initialization to satisfy React/ESLint hook constraints.

#### Notes
- i18n baseline is now ready for expanding translations across all feature pages.

### 2026-03-02 — Phase 1 (Shell and Route Scaffolding)

#### Added

- Reusable app shell components:
  - Header
  - Sidebar
  - Footer
  - Route placeholder block
- Route stubs for required app paths:
  - `/courses`
  - `/courses/[slug]`
  - `/courses/[slug]/lessons/[id]`
  - `/dashboard`
  - `/profile`
  - `/profile/[username]`
  - `/leaderboard`
  - `/settings`
  - `/certificates/[id]`

#### Changed

- Root app layout now wraps all pages with the shared app shell.
- Landing page replaced with Phase 1 starter content aligned to bounty scope.

#### Fixed

- N/A

#### Notes

- App route structure is now ready for Phase 1 feature implementation (i18n, wallet, and full page UIs).

### 2026-03-02 — Phase 0 (Bootstrap)

#### Added

- Next.js app scaffold with TypeScript and Tailwind.
- Backend scaffold (`backend/`) with Fastify + TypeScript.
- Workspace package scaffold (`packages/shared`) for shared contracts and types.
- Root workspace scripts for `dev`, `build`, `typecheck`, and `lint`.
- Root `.env.example` baseline for app/backend configuration.

#### Changed

- Monorepo root `package.json` updated to npm workspaces.

#### Fixed

- Backend dependency resolution issue by installing workspace runtime deps (`fastify`, `@fastify/cors`, `zod`, `dotenv`) in the `backend` workspace.
- `private` fields normalized to boolean in root and shared package manifests.

#### Notes

- Runtime server verification is environment-dependent; typecheck is passing for `app`, `backend`, and `@academy/shared`.
