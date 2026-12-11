# Encore Events — Event Ticket Booking

Encore Events is a full-stack event ticket booking application built for the
Incubyte TDD Kata. Attendees can discover and filter upcoming events, book
tickets, review their bookings, and cancel eligible bookings. Administrators
can create, update, and delete events, and add seats.

## Technology

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt
- **Backend tests:** Jest, Supertest, mongodb-memory-server
- **Frontend:** React, Vite, Tailwind CSS
- **Frontend tests:** Vitest, React Testing Library

## Project structure

```text
backend/
  scripts/        Seed script
  src/
    controllers/  HTTP request handlers
    middleware/   Authentication and role checks
    models/       Mongoose models
    routes/       API route definitions
    services/     Business logic
    utils/        Shared validation helpers
  tests/          Jest and Supertest suites
frontend/
  src/
    auth/         Session and user context
    components/   Shared UI
    pages/        Login, registration, events, bookings, admin
    test/         Vitest setup and UI tests
prompts/          Transcript-export limitation notice
```

## Prerequisites

- Node.js 20.19 or newer (Node 22 or 24 LTS recommended)
- npm
- MongoDB running locally, or a MongoDB connection string

## Setup and run

### Backend

In PowerShell:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set `MONGODB_URI`, a strong `JWT_SECRET`, and the
`ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` values for the seeded
administrator. The example uses a local MongoDB database.

Seed the administrator and three sample events, then start the API:

```powershell
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default. `npm start` starts it
without file watching.

### Frontend

In a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). The frontend API base
defaults to `http://localhost:5000/api`; set `VITE_API_URL` to override it.
Registration creates attendee accounts. Sign in with the configured seed
administrator to access event management.

## Environment variables

Backend variables are documented in [`backend/.env.example`](backend/.env.example):

| Variable | Purpose |
| --- | --- |
| `PORT` | API listening port (defaults to `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `FRONTEND_ORIGIN` | Allowed browser origin for CORS |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `ADMIN_NAME` | Seed administrator display name |
| `ADMIN_EMAIL` | Seed administrator login email |
| `ADMIN_PASSWORD` | Seed administrator password |

The optional frontend variable is in
[`frontend/.env.example`](frontend/.env.example):

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL; defaults to `http://localhost:5000/api` |

## Test report

Run backend tests and coverage with `cd backend; npm run test:coverage`:

```text
PASS tests/auth.register.test.js
PASS tests/auth.login.test.js
PASS tests/events.add-seats.test.js
PASS tests/booking.create.test.js
PASS tests/bookings.cancel.test.js
PASS tests/bookings.me.test.js
PASS tests/events.unique-code.test.js
PASS tests/events.crud.test.js
PASS tests/events.search.test.js

All files                |   87.41 |    71.52 |     100 |   87.41
Test Suites: 9 passed, 9 total
Tests:       34 passed, 34 total
Snapshots:   0 total
```

Run frontend tests with `cd frontend; npm test`:

```text
Test Files  1 passed (1)
Tests       5 passed (5)
```

`npm run build` in `frontend` succeeds. `npm run lint` succeeds with six
non-blocking React lint warnings. The frontend dependency audit reports zero
vulnerabilities; the backend runtime-only audit (`npm audit --omit=dev`)
reports zero vulnerabilities. The backend development dependency audit still
reports moderate advisories in Jest's transitive `glob` dependency.

## Screenshots

A browser preview of the sign-in page was checked during verification. The
browser capture is attached to the session, but the available capture tool
does not save an image into the repository. No screenshot image is therefore
included here; add screenshots of the sign-in, events, bookings, and admin
pages here when exporting them from a local browser.

## My AI Usage

- **AI tool:** Copilot SDK in VS Code.
- **How I used it:** Worked through the backend features in RED/GREEN/REFACTOR
  order, implemented the frontend and seed workflow, and helped write
  documentation and validate tests/builds.
- **Reflection:** _[Write your own reflection here.]_

## Session prompt history

The requested complete, unedited transcript is not included. The available
session-context tool only exposes bounded excerpts and truncates messages; it
cannot export the complete original conversation. See
[`prompts/README.md`](prompts/README.md) for details. No reconstructed history
is presented as an original export.
