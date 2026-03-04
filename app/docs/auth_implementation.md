# Auth Implementation

## Goal

Meet the bounty account-linking requirement while keeping local development and reviewer testing unblocked.

- Sign in with `wallet` OR `Google` OR `GitHub`
- Link additional methods later
- Use any linked method to sign in
- Require wallet linkage for finalize/credential flows

## Current Stack

- Frontend auth SDK: `@privy-io/react-auth`
- Backend auth SDK: `@privy-io/node` (latest replacement for deprecated `@privy-io/server-auth`)

## Frontend Behavior

Main file: `app/src/components/providers/auth-provider.tsx`

- Two runtime modes:
  - `mock`: no external auth dependency, non-blocking fallback
  - `privy`: full Privy auth + linking flow
- `useAuth()` exposes:
  - state: `ready`, `authenticated`, `userId`, `email`, `walletAddress`
  - linked methods: `wallet`, `google`, `github`
  - actions: `login`, `logout`, `linkWallet`, `linkGoogle`, `linkGithub`
- Privy config is Solana-only:
  - `walletChainType: "solana-only"`
  - `externalWallets.solana.connectors = toSolanaWalletConnectors(...)`
  - `walletConnect.enabled = false`
  - wallet list: `phantom`, `solflare`, `backpack`, `jupiter`
- Privy access token is passed to backend validation service via:
  - `backendValidationService.setAccessTokenResolver(...)`

Related integration surfaces:

- `app/src/components/layout/app-header.tsx`
  - shows Privy auth control in `privy` mode
  - keeps wallet-adapter-only controls in `mock` mode
- `app/src/app/settings/page.tsx`
  - account linking UI and method status
- Validation pages use wallet fallback:
  - if wallet-adapter public key is missing, linked Privy wallet address is used

## Backend Behavior

Main file: `backend/src/server.ts`

- `AUTH_MODE=mock`:
  - validation endpoints do not require bearer token
- `AUTH_MODE=privy`:
  - validation endpoints require `Authorization: Bearer <token>`
  - token verified with `privyClient.utils().auth().verifyAccessToken(token)`
  - invalid/missing token returns `401`
- Uses `@privy-io/node` with:
  - `PRIVY_APP_ID`
  - `PRIVY_APP_SECRET`
  - optional `PRIVY_JWT_VERIFICATION_KEY`

Protected validation endpoints:

- `POST /api/validation/complete-lesson`
- `POST /api/validation/finalize-course`
- `POST /api/validation/claim-achievement`

## Mode Selection Rules (Important)

Frontend mode resolution (`app/src/lib/auth/auth-mode.ts`):

- If `NEXT_PUBLIC_AUTH_MODE=mock` -> always `mock`
- If `NEXT_PUBLIC_AUTH_MODE=privy` and `NEXT_PUBLIC_PRIVY_APP_ID` exists -> `privy`
- If `NEXT_PUBLIC_AUTH_MODE=privy` but app id missing -> fallback to `mock`
- If `NEXT_PUBLIC_AUTH_MODE` is unset:
  - `privy` when app id exists
  - otherwise `mock`

This means local/reviewer usage is safe by default without Privy setup.

## How To Enable Full Privy Flow

Set env values and restart frontend/backend.

Frontend (`app/.env.local`):

- `NEXT_PUBLIC_AUTH_MODE=privy`
- `NEXT_PUBLIC_PRIVY_APP_ID=<your_privy_app_id>`

Backend (root `.env` or backend runtime env):

- `AUTH_MODE=privy`
- `PRIVY_APP_ID=<your_privy_app_id>`
- `PRIVY_APP_SECRET=<your_privy_app_secret>`
- `PRIVY_JWT_VERIFICATION_KEY=<optional_static_jwt_key>`

## Mock-First Fallback (Reviewer Friendly)

If Privy env is not provided, app runs in `mock` mode and remains testable:

- no hard auth dependency for core UX checks
- validation service stays usable with local fallback behavior
- no OAuth dashboard setup required for first-pass review

To switch from fallback to real auth, change env from `mock` to `privy` and provide Privy keys.
