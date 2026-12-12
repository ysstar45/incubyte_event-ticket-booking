# Encore Events

## Event Ticket Booking System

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

## Local setup and run

### Backend

The backend uses `backend/.env` for its local configuration. This file is
already present in this workspace. For a fresh clone, create `backend/.env`
and add the variables listed in the [Backend environment variables](#backend-environment-variables)
table below. Use your own MongoDB connection string and a strong, private JWT
secret.

```powershell
Set-Location backend
npm install
```

Make sure MongoDB is running and that `backend/.env` has the required values.
Seed the administrator and three sample events, then start the API:

```powershell
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default. Use `npm start` to run
it without file watching.

### Frontend

In a second terminal, install dependencies and start Vite:

```powershell
Set-Location frontend
npm install
npm run dev
```

The frontend uses `frontend/.env` for its local configuration. This file is
already present in this workspace. For a fresh clone, create it with the
frontend variable shown below. Open the Vite URL (normally
`http://localhost:5173`). Register an attendee account, or sign in with the
seed administrator to access event management.

## Environment configuration

Environment files contain local settings and credentials. Do not commit
`backend/.env` or `frontend/.env`; both are ignored by Git. The files are
intentionally not included in the repository, so create them locally when
setting up a fresh clone.

### Backend environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | API listening port (defaults to `5000`) |
| `MONGODB_URI` | MongoDB connection string; for example, a local `mongodb://127.0.0.1:27017/event_ticket_booking` URI |
| `FRONTEND_ORIGIN` | Browser origin allowed by CORS (normally `http://localhost:5173`) |
| `JWT_SECRET` | Private, sufficiently long secret used to sign authentication tokens |
| `ADMIN_NAME` | Display name for the seeded administrator |
| `ADMIN_EMAIL` | Login email for the seeded administrator |
| `ADMIN_PASSWORD` | Strong password for the seeded administrator |

Add those entries to `backend/.env`, replacing the administrator credentials
and JWT secret with private values:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/event_ticket_booking
FRONTEND_ORIGIN=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_NAME=Event Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
```

### Frontend environment variable

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL; defaults to `http://localhost:5000/api` |

Add this entry to `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Restart the Vite development server after changing frontend environment
variables.

## Test report

Run backend tests and coverage from the `backend` directory:

```powershell
npm run test:coverage
```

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

Run frontend tests from the `frontend` directory:

```powershell
npm test
```

```text
Test Files  1 passed (1)
Tests       5 passed (5)
```

The frontend production build succeeds. `npm run lint` exits successfully with
six non-blocking React lint warnings. At the time of verification, the
frontend audit and backend runtime-only audit (`npm audit --omit=dev`) reported
zero vulnerabilities. The full backend development-dependency audit reported
moderate advisories in Jest's transitive `glob` dependency.

## Screenshots
### Sign up and sign in
![Sign up and sign in](docs/screenshots/signup-signin.png)

### Attendee: events dashboard
![User dashboard](docs/screenshots/userdashboard.png)

### Attendee: booking tickets
![Booking feature](docs/screenshots/user_booking_feature.png)

### Attendee: My Bookings and cancellation
![My bookings and cancel](docs/screenshots/user_bookings_cancel.png)

### Admin: dashboard
![Admin dashboard](docs/screenshots/admindashboard.png)

### Admin: create event
![Admin create event](docs/screenshots/admin_create_event_feature.png)

### Database: users, events and bookings collections
![Users collection](docs/screenshots/users_database.png)
![Events collection](docs/screenshots/events_database.png)
![Bookings collection](docs/screenshots/bookings_database.png)

## My AI Usage

**AI tools used**
- GitHub Copilot Chat (agent mode) in VS Code:** the main tool for building the project.

**How I used them**
- I gave Copilot the assessment document and asked it to propose the folder structure and the order of TDD cycles. I reviewed and approved the plan before it began.
- Copilot worked through the backend features (auth, events CRUD, unique event code, search, booking, add-seats, my bookings, cancellation) in red/green/refactor cycles, then built the React + Tailwind frontend, the seed script and the README.
- I set up MongoDB, configured the environment variables, seeded the database, ran the app locally, and tested the admin and attendee flows in the browser. I also ran the backend and frontend test suites to confirm they pass.

**Reflection**
AI sped up the repetitive parts of this kata: project scaffolding, test setup, boilerplate and documentation. Working in small TDD cycles meant I could see each business rule (unique event code, ticket limits, past-event blocking, cancellation rules) covered by a test before it was implemented. The agent did not handle everything on its own. I had to configure and run the environment, fix setup problems, and check the result against the assessment requirements. Next time I would review each AI-written commit more closely as it lands, so I understand the code earlier, and I would add end-to-end tests for the booking flow.

## Session prompt history

The requested complete, unedited transcript is not included. The available
session-context tool only exposes bounded excerpts and truncates messages; it
cannot export the complete original conversation. See
[`prompts/README.md`](prompts/README.md) for details. No reconstructed history
is presented as an original export.
