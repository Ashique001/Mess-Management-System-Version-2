# MessTract 2.0

A multi-tenant web app for running a **mess**, the shared-meal households common
in Bangladesh. It replaces the paper notebook: daily meals, market (bazar)
spending, member deposits, and an automatic settlement showing who owes what.

**[Live site](https://messtrack2.vercel.app)** ·
**[API health check](https://mess-management-system-version-2.vercel.app/api/health)** ·
[Run it locally](#run-it-locally) (no database setup needed)

![Front page with an interactive example meal sheet](docs/screenshots/home.png)

## At a glance

| | |
|---|---|
| **Type** | SaaS: many messes on one installation, each seeing only its own data |
| **Frontend** | React 19, React Router, Tailwind CSS 4, Vite |
| **Backend** | Node.js, Express 5, Mongoose, Zod |
| **Database** | MongoDB Atlas |
| **Hosting** | Vercel (two projects: website and serverless API) |
| **Tests** | Vitest and Supertest, against a temporary real MongoDB |
| **History** | Rebuilt for the web from a C# WinForms and SQL Server desktop app |

## Engineering highlights

- **Tenant isolation.** The mess ID always comes from the logged-in user, never
  from the request. Another mess's record looks like it does not exist (404),
  and tests check this.
  ([`tenant.js`](backend/src/services/tenant.js),
  [`mess-data.test.js`](backend/tests/mess-data.test.js))
- **Role-based access.** Super admin, mess admin and manager, enforced on the
  server in one readable place. The platform screens show the super admin
  accounts and limits, not a mess's meals or money.
  ([`app.js`](backend/src/app.js))
- **Exact money.** Amounts are stored as whole paisa (integers), so sums do not
  drift. The settlement maths is a set of pure functions.
  ([`calculations.js`](backend/src/lib/calculations.js))
- **Logins that can be ended at once.** The user and mess are read on every
  request, so suspending a mess, disabling an account or changing a password
  takes effect immediately, even with a valid token.
  ([`auth.js`](backend/src/middleware/auth.js))
- **Built for serverless.** One database connection is reused between requests,
  and rate limit counters live in MongoDB because instances share no memory.
  ([`db.js`](backend/src/db.js),
  [`rateLimit.js`](backend/src/middleware/rateLimit.js))
- **Security basics done properly.** bcrypt password hashing, validation of
  input with Zod (which also blocks query operator injection), Helmet on the
  API and a Content-Security-Policy on the website.
- **A chart without a chart library.** The growth graphs are hand-built SVG with
  pointer and keyboard readouts and a table view.
  ([`GrowthChart.jsx`](frontend/src/components/GrowthChart.jsx))

## Screenshots

All data shown is made up.

**Super admin dashboard:** platform totals, growth over time and approvals.

![Super admin dashboard with growth charts](docs/screenshots/super-admin.png)

**Mess dashboard:** totals, the current meal rate and recent activity.

![Mess dashboard](docs/screenshots/mess-dashboard.png)

**Monthly sheet:** lunch and dinner for every member, day by day, with Bangla
headings.

![Daily meal sheet](docs/screenshots/monthly-sheet.png)

## Features by role

| Role | Can do |
|---|---|
| **Visitor** | Read the pricing page and register a mess, optionally with a bKash or Nagad transaction ID |
| **Super admin** (platform owner) | Approve, suspend and delete messes, check transaction IDs, set member limits, reset passwords, follow growth |
| **Mess admin** | Everything a manager can, plus assign up to two managers from the members list and edit mess settings |
| **Manager** | Members, deposits, market expenses, daily meals, monthly overview and settlement reports |

How the settlement works:

```
Meal rate = market cost ÷ number of meals
Balance   = deposit − (meals × meal rate)      for the chosen period
```

## Architecture

```mermaid
flowchart LR
    B[Browser] --> W["Website<br/>React + Vite<br/>(Vercel)"]
    B -- "JSON over HTTPS<br/>Bearer token" --> A["API<br/>Express serverless function<br/>(Vercel)"]
    A --> D[("MongoDB Atlas")]
```

A request for a mess's data passes through these steps:

```
database → authenticate → role check → active mess → validate → query by messId
```

Sign-in and sign-up are also rate limited.

## Run it locally

You need **Node.js 22.22 or newer**. The demo mode creates a temporary database
with sample data, so there is nothing to configure. The first run downloads
MongoDB (several hundred MB), and the data disappears when you stop it.

```sh
git clone https://github.com/Ashique001/Mess-Management-System-Version-2.git
cd Mess-Management-System-Version-2

# Terminal 1: API on http://localhost:5000
cd backend
npm install
npm run demo

# Terminal 2: website on http://localhost:5173
cd frontend
npm install
npm run dev
```

Log in at <http://localhost:5173/login>. The password for every demo account is
`demo-password`.

| Demo login | Role |
|---|---|
| `owner@demo.test` | Super admin |
| `admin@demo.test` | Mess admin |
| `manager@demo.test` | Manager |
| `pending@demo.test` | Admin of a mess waiting for approval |

To use your own database instead, copy `backend/.env.example` to `backend/.env`,
fill it in and run `npm run dev`. See the
[backend guide](backend/README.md#run-with-your-own-database).

## Tests and checks

Run in `backend` and in `frontend`:

```sh
npm test
npm run lint
```

The website also has `npm run build`. The backend tests cover sign-in, tenant
isolation, mess records and reports, the super admin routes and the demo data.

## Project layout

```
backend/
  src/routes/       one file per area of the API
  src/middleware/   login, roles, rate limits, database, errors
  src/models/       Mongoose models
  src/services/     accounts, reports, platform and tenant helpers
  src/lib/          calculations, validation, dates, tokens
  tests/            API and unit tests
frontend/
  src/pages/        one file per screen
  src/components/   layout, tables, charts, public page design
  src/auth/         session and what each role sees
  src/hooks/        loading data and handling forms
  src/lib/          API client and formatting
MessMealManagement/ the original desktop app, kept for reference
```

## Documentation

- [API guide and reference](backend/README.md)
- [Website guide](frontend/README.md)
- [Deploying to Vercel and MongoDB Atlas](backend/docs/DEPLOYMENT.md)

## Known limitations and next steps

- Payments are checked by hand. The app does not verify transaction IDs, end the
  free trial or set a member limit from the chosen plan.
- No email verification or password reset by email.
- Mess members are records and cannot log in.
- No audit log.
- Tests and lint are run locally; there is no CI pipeline yet.
- The login token is kept in `localStorage`, protected by React's escaping and
  the Content-Security-Policy.

## Developers

- **Taufiq**: [github.com/hossaintaufiq](https://github.com/hossaintaufiq)
- **Ashique**: [github.com/Ashique001](https://github.com/Ashique001)
