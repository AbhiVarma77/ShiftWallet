<p align="center">
  <img src="docs/banner.png" alt="ShiftWallet: every shift, every employer, one clear view of your pay" width="100%" />
</p>

<p align="center">
  <a href="https://shiftwallet.pages.dev"><img src="https://img.shields.io/badge/▶_Try_the_live_app-shiftwallet.pages.dev-2BB673?style=for-the-badge" alt="Try the live app" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript strict" />
  <img src="https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/SQLite-offline--first-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Supabase-auth_%26_sync-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/tests-148_passing-2BB673?style=flat-square&logo=jest&logoColor=white" alt="148 tests passing" />
  <img src="https://img.shields.io/badge/platforms-iOS_·_Android_·_Web-1F3A5F?style=flat-square" alt="iOS, Android and Web" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license" /></a>
</p>

<p align="center">
  <a href="#-why-shiftwallet">Why</a> ·
  <a href="#-screenshots">Screenshots</a> ·
  <a href="#-features">Features</a> ·
  <a href="#-engineering-highlights">Engineering</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-getting-started">Getting started</a> ·
  <a href="#-roadmap">Roadmap</a>
</p>

---

## 💡 Why ShiftWallet

Millions of people work more than one job: a café in the morning, a warehouse at night, events at weekends.
Each employer has its own rate, its own breaks and its own overtime rules, so working out
*"how much have I earned this week?"* means spreadsheets, notes apps and guesswork.

**ShiftWallet answers that in one glance.** Log a shift in seconds, or run a live timer, and see your pay
across every employer, worked out to the penny. It works with no signal, and your data follows you to every device.

## 📱 Screenshots

<p align="center">
  <a href="https://shiftwallet.pages.dev"><img src="docs/screenshots/landing.png" width="100%" alt="ShiftWallet website: animated hero with a live phone preview" /></a>
  <br /><sub><b>Website</b>: animated hero, live ticking timer, features grid, comparison table and FAQ, fully responsive from phone to desktop</sub>
</p>

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" width="200" alt="Home screen" /><br /><sub><b>Home</b>: this week's pay, live timer, your jobs and a one-tap “Add job” card</sub></td>
    <td align="center"><img src="docs/screenshots/shifts.png" width="200" alt="Shifts screen" /><br /><sub><b>Shifts</b>: a week at a glance, filterable by employer</sub></td>
    <td align="center"><img src="docs/screenshots/earnings.png" width="200" alt="Earnings screen" /><br /><sub><b>Earnings</b>: daily chart and per-employer breakdown</sub></td>
    <td align="center"><img src="docs/screenshots/log-shift.png" width="200" alt="Log a shift screen" /><br /><sub><b>Log a shift</b>: done in seconds, with live pay preview</sub></td>
  </tr>
</table>

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>⏱️ Live shift timer</h4>
      Start, pause for a break and stop. Time comes from saved timestamps, so closing the app or restarting the phone never loses a minute.
    </td>
    <td width="50%" valign="top">
      <h4>🏢 Every employer, side by side</h4>
      Each job has its own hourly rate, colour and logo. Pay is kept per employer, and different currencies are never added together.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>✍️ Log past shifts in seconds</h4>
      Enter start and end times (overnight shifts handled) or just a duration. Typing <code>7h 45m</code>, <code>5h30m</code>, <code>9am</code> or <code>17:30</code> all work.
    </td>
    <td valign="top">
      <h4>💷 Pay you can trust</h4>
      Decimal-exact money maths, pay-rate history (old shifts keep their old rate), and daily or weekly overtime with multipliers.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>📊 Earnings insights</h4>
      Week, month and six-month charts, per-employer breakdowns, weekly goals, and period-against-period comparison.
    </td>
    <td valign="top">
      <h4>☁️ Offline first, synced everywhere</h4>
      Everything is saved on the device first. Sign in and your shifts sync across phone, tablet and web automatically.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🔐 Private by design</h4>
      Row-level security means each account can only ever read its own rows. Includes a "download my data" PDF and full account deletion.
    </td>
    <td valign="top">
      <h4>🌗 Polished everywhere</h4>
      Light and dark themes, screen-reader labels, large touch targets, and a web app you can add to your home screen.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🛠️ Fix any shift, any time</h4>
      Clocked out late or forgot to start the timer? Adjust the date, start, end or breaks after a shift ends, with a live preview of the new length. Hours and pay update instantly.
    </td>
    <td valign="top">
      <h4>➕ Add a job from the home screen</h4>
      Every job appears on the home screen, even ones with no shifts yet this week. Tap one to open it, or tap <b>Add job</b> to set up a new employer in seconds.
    </td>
  </tr>
</table>

## 🧠 Engineering highlights

Tracking pay sounds simple until real life gets involved. These are the problems ShiftWallet solves properly:

| Challenge | How it's solved |
| --- | --- |
| **The app is killed mid-shift** | No in-memory timer. Every start, break and stop is written straight to SQLite in a single transaction, and elapsed time is always worked out again from saved timestamps. |
| **Clocks go forward or back** | Durations come from the difference between two instants, never from wall-clock times. Local times are converted with IANA time zones, and moving a shift onto a DST-change day keeps breaks at the right wall-clock time. |
| **Floating-point money errors** | All money uses `big.js` decimals, rounded half-up to each currency's minor unit (0, 2 or 3 decimals). Totals are exact sums of the lines shown. |
| **Overtime across days and weeks** | Daily overtime is applied first, and only the remaining regular hours count towards the weekly threshold, so nothing is counted twice. Rules are looked up by the date of each shift. |
| **Two jobs at the same time** | "Unique hours worked" merges overlapping intervals, so double-booked time is counted once while each employer is still paid correctly. |
| **Editing on two devices offline** | A transactional outbox queues every change, and the server's last-writer-wins trigger ignores stale writes. Pulls use cursors with an overlap window, and deletions travel as id-only tombstones. |
| **A new phone, an existing account** | The first sync takes the account's saved settings instead of the new device's defaults, so nothing gets overwritten. |
| **SQLite in a browser** | SQLite runs as WebAssembly in a worker with cross-origin isolation, and a cross-tab lock hands the database over safely between tabs. |

## 🏗 Architecture

<p align="center">
  <img src="docs/architecture.png" alt="Architecture: screens, services, calculations and repositories on the device, SQLite storage, an outbox and sync engine pushing to and pulling from Supabase" width="100%" />
</p>

**Rule of thumb:** screens call services, services call repositories, and repositories run SQL.
Calculations are pure functions with no I/O, so the logic that decides people's pay is fully unit-tested.
Design decisions are written down in [`docs/DECISIONS.md`](docs/DECISIONS.md).

<details>
<summary><b>📂 Project structure</b></summary>

```
src/
  app/            Screens (Expo Router: each file is a route)
    welcome.tsx   Public landing page (web)
    (tabs)/       Home · Shifts · Earnings · Profile
    auth/         Sign up, sign in, password reset, OAuth callback
    jobs/         Employers list, details, add/edit form
    shifts/       Log a shift, shift details
  components/     Design-system primitives, charts, shift cards
  services/       Business logic, no UI
    calculations/ Shifts, breaks, salary and overtime, interval union
    sync/         Cloud sync engine and Supabase adapter
    export/       "Download my data" report
  repositories/   SQL access per table, plus the sync outbox
  database/       Versioned SQLite migrations and adapters
  hooks/ store/ theme/ types/ utils/ validation/
supabase/
  migrations/     Postgres schema, triggers, row-level security
  functions/      Edge Function: delete account
tests/
  unit/           Pure calculation, time and money tests
  integration/    Services and sync against a real in-memory SQLite
```

</details>

## 🛠 Tech stack

| Layer | Technology |
| --- | --- |
| **App** | React Native 0.88 · Expo SDK 58 · Expo Router · TypeScript (strict) · React Compiler |
| **State** | Zustand |
| **Local data** | SQLite via `expo-sqlite` (WebAssembly on web) · versioned migrations |
| **Backend** | Supabase: Auth (email, Google, Apple) · Postgres · row-level security · Edge Functions |
| **Correctness** | Zod validation · `big.js` decimal money · IANA time-zone maths |
| **Quality** | Jest (unit and integration) · ESLint · strict type-checking |
| **Hosting** | Cloudflare Pages (web) · EAS (iOS and Android builds) |

## 🚀 Getting started

**Prerequisites:** Node 22.13+ (24.3+ recommended) and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/AbhiVarma77/ShiftWallet.git
cd ShiftWallet
npm install
cp .env.example .env.local     # add your Supabase URL and anon key
npx expo start                 # press i (iOS) · a (Android) · w (web)
```

Then run the SQL files in [`supabase/migrations/`](supabase/migrations) once in your Supabase SQL Editor.

| Command | What it does |
| --- | --- |
| `npm test` | Runs all 148 unit and integration tests |
| `npm run typecheck` | Strict TypeScript check |
| `npm run lint` | ESLint, including React Compiler rules |
| `npm run web:local` | Web preview with the headers SQLite needs |
| `npm run deploy:web` | Builds the web app and deploys it to Cloudflare Pages |

## ✅ Testing

The code that decides how much someone gets paid is covered by **148 automated tests**:

- **Calculations**: breaks, overtime (daily, then weekly), pay-rate history, rounding, currencies, overlapping shifts
- **Time**: DST transitions, overnight shifts, time-zone conversion, flexible time and duration input
- **Shift engine**: timer lifecycle, pause and resume, manual entry, edits, moving shifts between dates
- **Sync**: two simulated devices against an in-memory server, covering conflicts, retries, tombstones, settings and new devices
- **Data export and auth** flows

Integration tests run the real services against **real SQLite** (`node:sqlite`), not mocks.

## 🗺 Roadmap

- [x] Live shift timer, breaks and manual entry
- [x] Multiple employers with pay-rate history and overtime
- [x] Earnings analytics, weekly goals and period comparison
- [x] Supabase auth (email, Google, Apple) and offline-first sync
- [x] "Download my data" PDF and account deletion
- [x] Web app, installable to the home screen
- [x] Edit shifts after they finish, with a live length preview
- [x] Add jobs straight from the home screen
- [x] Redesigned public website with animated hero
- [ ] Shift schedules and reminders
- [ ] CSV / Excel export
- [ ] Biometric lock
- [ ] Native date and time pickers
- [ ] App Store and Google Play release

## 📄 License

Released under the [MIT License](LICENSE). Copyright © 2026 Jagadabi Yaswanth Abhishek Varma.

## 👤 Author

**Jagadabi Yaswanth Abhishek Varma**

[![GitHub](https://img.shields.io/badge/GitHub-AbhiVarma77-181717?style=flat-square&logo=github)](https://github.com/AbhiVarma77)

If you like this project, a ⭐ on the repo means a lot.
