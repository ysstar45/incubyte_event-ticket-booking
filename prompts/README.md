
Prompt:`Event Ticket Booking System Incubyte Assessment.docx` I'm attaching an assessment document: "TDD Kata: Event Ticket Booking System".
Read it fully and build the project in a NEW git repository, following every
requirement in it. Work step by step and do not skip the process rules.

STACK
- Backend: Node.js + Express, MongoDB (Mongoose), JWT auth, bcrypt.
- Tests: Jest + Supertest + mongodb-memory-server (backend), Vitest +
  React Testing Library (frontend).
- Frontend: React (Vite), HTML5, CSS3, Tailwind CSS. Responsive, modern UI.

STRUCTURE
- /backend  (routes -> controllers -> services -> models; keep SOLID, small
  functions, clear names, comments where useful)
- /frontend
- /prompts  (see below)
- README.md

PROCESS (very important)
1. Use strict TDD. For every backend feature: write failing tests first
   (RED) and commit, then the minimal code to pass (GREEN) and commit, then
   refactor (REFACTOR) and commit. Do this for: auth, event CRUD, unique
   event code, search/filter, booking, add-seats, my bookings, cancellation.
2. Business rules to cover with tests: unique event code (create + update),
   tickets must be an integer >= 1 and <= seats available (seats unchanged on
   invalid), no booking past events, booking record stores user, event,
   tickets, total price (price at booking time x tickets), booked-at time,
   status (confirmed/cancelled), only the owner can cancel, only before the
   event starts, cancel returns seats, no double cancel. Admin-only routes
   return 403 for normal users. Use atomic updates to avoid overselling.


FRONTEND
- Register/login forms, events dashboard, search + filters (name, venue,
  category, date range, price range), Book button with ticket-count picker
  (disabled if sold out or already started), My Bookings page with Cancel
  button only where cancellable, admin UI to add/update/delete events and add
  seats. Store the JWT safely and protect routes by role.

DELIVERABLES
- README.md with: project explanation, backend + frontend setup steps, env
  variables (.env.example), screenshots section, test report (paste real
  test + coverage output), and a section titled "My AI Usage" listing the AI
  tools used, how I used them, and a short reflection. Leave the reflection
  as a placeholder for ME to write in my own words.
- /prompts folder containing the COMPLETE, UNEDITED chat history of this
  session (export it as-is from the tool; do not summarise or edit).
- A seed script that creates one admin user and a few sample events.

Start by proposing the folder structure and the ordered list of TDD cycles,
wait for my OK, then begin with the first failing test.




AI Agent gives : event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   ├── scripts/seed.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── test/
│   ├── package.json
│   └── ...
├── prompts/
├── README.md
└── .gitignore

Proposed repository structure
Ordered backend TDD cycles
For each cycle: RED — add failing tests and commit; GREEN — implement the smallest change that passes and commit; REFACTOR — improve the code while keeping tests green and commit.

Authentication — registration, login, password hashing, JWTs, and protected-route behavior.
Event CRUD — admin-only create, update, and delete; upcoming-event listing.
Unique event code — reject duplicate codes on both create and update.
Search and filters — name, venue, category, date range, and price range.
Booking — validate ticket count, reject past events, prevent overselling atomically, and verify booking record fields and price-at-booking.
Add seats — admin-only seat increases and validation.
My bookings — return the authenticated user’s bookings.
Cancellation — owner and event-time restrictions, seat restoration, status changes, and rejection of repeat cancellation.
After those backend cycles, I’ll add focused frontend tests and implement the React/Vite UI, then document setup, seed data, tests, and AI usage. I’ll create the new repository and start with the first failing authentication test only after you approve this structure and sequence.

Prompt: Ok I Approved
