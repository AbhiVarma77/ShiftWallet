<div align="center">

# ShiftWallet

**Your work. Your time. Your earnings.**

Track shifts, hours, breaks and pay across every job you work, all in one place.
Works offline and syncs to the cloud when you're signed in.

[**Live web app →**](https://shiftwallet.pages.dev)

![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-offline--first-003B57?logo=sqlite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-auth_%26_sync-3FCF8E?logo=supabase&logoColor=white)
![Jest](https://img.shields.io/badge/tests-148_passing-C21325?logo=jest&logoColor=white)

<img src="docs/screenshots/home.png" width="200" alt="Home screen: weekly pay, shift timer and earnings by employer" />
<img src="docs/screenshots/shifts.png" width="200" alt="Shifts screen: week calendar with logged shifts" />
<img src="docs/screenshots/earnings.png" width="200" alt="Earnings screen: daily pay chart and employer breakdown" />
<img src="docs/screenshots/log-shift.png" width="200" alt="Log a shift form" />

</div>

## Features

- **Multiple employers**: each job has its own hourly rate, colour and logo, and its pay is kept separate.
- **Live shift timer**: start, pause for breaks and stop. Time comes from saved timestamps, so closing the app never loses it.
- **Quick manual entry**: log past shifts by start/end time (overnight shifts handled) or by duration ("7h 45m", "5h30m", "7.5").
- **Accurate pay**: decimal-safe money maths, pay-rate history (old shifts keep their old rate), and daily/weekly overtime rules.
- **Earnings insights**: week, month and 6-month charts, a per-employer breakdown, and period comparisons.
- **Offline first**: everything is saved on the device in SQLite and works without a connection.
- **Cloud sync**: Supabase account, with sync between devices that keeps the newest change when two edits clash.
- **Runs everywhere**: iOS, Android and the web. The web app can be added to a phone's home screen.
- **Light and dark themes**, accessible touch targets and screen-reader labels.

## Tech stack

| Area | Tools |
| --- | --- |
| App | React Native, Expo SDK 58, Expo Router, TypeScript (strict), React Compiler |
| State | Zustand |
| Local data | SQLite (`expo-sqlite`, WebAssembly on web), versioned migrations |
| Backend | Supabase: Auth (email, Google, Apple), Postgres with row-level security, Edge Functions |
| Sync | Transactional outbox, cursor-based pull, tombstones for deletes |
| Validation and maths | Zod, big.js |
| Testing | Jest: unit tests, plus integration tests against real in-memory SQLite |
| Hosting | Cloudflare Pages (web) |

## Getting started

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and anon key (see below)
npx expo start               # press i (iOS), a (Android) or w (web)
```

`.env.local` needs:

```
EXPO_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

Then run the SQL in `supabase/migrations/` once in your Supabase project's SQL Editor.

| Command | What it does |
| --- | --- |
| `npm test` | Unit and integration tests (Jest) |
| `npm run typecheck` | TypeScript strict check |
| `npm run lint` | ESLint, including React Compiler rules |
| `npm run web:local` | Web preview with the headers SQLite needs |
| `npm run deploy:web` | Build the web app and deploy it to Cloudflare Pages |

> Requires Node 22.13+, 24.3+ (recommended) or 26+.

## Architecture

```
src/
  app/            Screens (Expo Router: each file is a route)
    (tabs)/       Home · Shifts · Earnings · Profile
    auth/         Sign up, sign in, password reset, OAuth callback
    jobs/         Employers list, details, add/edit form
    shifts/       Log a shift, shift details
  components/     Reusable UI (design-system primitives, charts, shift cards)
  services/       Business logic, no UI
    calculations/ Pure maths: shifts, breaks, salary/overtime, interval union
    sync/         Cloud sync engine and Supabase adapter
  repositories/   SQL access per table, plus the sync outbox
  database/       SQLite migrations and adapters
  hooks/ store/ theme/ types/ utils/ validation/
supabase/         Postgres schema, row-level security and Edge Functions
tests/            Unit and integration tests
docs/DECISIONS.md Why things are built the way they are
```

**Rule of thumb:** screens call services, services call repositories, and repositories run SQL.
Calculations are pure functions with no I/O, so they're easy to test.

## Roadmap

- [x] Shift timer, breaks and manual entry
- [x] Multiple employers with pay-rate history and overtime
- [x] Earnings analytics and period comparison
- [x] Supabase auth and offline-first cloud sync
- [x] Web app (installable to the home screen)
- [ ] Schedules and shift reminders
- [ ] PDF / CSV / Excel export
- [ ] Biometric lock
- [ ] Native date/time pickers
- [ ] App Store and Play Store release (EAS)
