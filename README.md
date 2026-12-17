# Creators.app: login and booking flows

A Next.js build of the Figma assignment: creator registration and login, website setup, availability and bookings.

**Live demo:** https://creators-app-blue.vercel.app

**All screens:** https://creators-app-blue.vercel.app/screens

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. No database or keys are needed.

**Start at `/screens`.** It links to every frame in the Figma file, including the error states.

| Demo login | Value |
| --- | --- |
| Email | `aanya@example.com` |
| Password | `Creator@123` |
| Phone | `98765 43210` |
| OTP | `482916` |

Any other email starts the new account flow.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- CSS Modules, no UI library
- Route handlers for the API
- Geist and Inter fonts (self-hosted), Phosphor icons

## Structure

```
src/app/            pages and API routes
src/app/(dashboard) signed-in pages that share the sidebar
src/components/     auth, onboarding, dashboard, bookings, availability, ui
src/lib/            session, accounts, seed data, time and validation helpers
```

## API

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/check`, `login`, `signup`, `forgot`, `logout` | POST | Email flow |
| `/api/auth/otp` | POST, PUT | Send and verify a code |
| `/api/profile`, `/api/profile/photo` | GET, PUT | Profile, username check, photo |
| `/api/website` | PUT | Colour and font |
| `/api/availability` | GET, PUT | Weekly hours and rules |
| `/api/availability/unavailable` | POST, DELETE | Blocked dates |
| `/api/bookings` | GET, DELETE | List, cancel all upcoming |
| `/api/bookings/[id]` | PATCH | Accept, decline, undo |

## Decisions

- **Storage.** Data for one creator is kept in an encrypted, httpOnly cookie, so the app works on serverless hosting without a database. Accounts therefore exist only in the browser that created them. `readUser` and `writeUser` in `src/lib/session.ts` are the only functions to replace for a real database.
- **Clock.** The design is set on 5 October 2026, so the app runs on a demo clock (`src/lib/time.ts`). `?state=reminder`, `?state=soon` and `?state=live` show the states before and during a call.
- **Not connected.** Google and Apple sign-in, SMS, reset emails, refunds and video calls need third-party accounts. The interface says so where it matters, or the code marks where to connect them.
- **Pages without a design** (Messages, Analytics and so on) use the placeholder layout from the file.

## Deploy to Vercel

1. Import the repository at vercel.com/new.
2. Add `SESSION_SECRET` (`openssl rand -hex 32`).
3. Deploy.
