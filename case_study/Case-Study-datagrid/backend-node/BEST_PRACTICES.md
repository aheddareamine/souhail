# Node.js CRUD API — Good Practices (Insurance Policies dataset)

Dataset: `insurance_client_data/data.csv` — 1200 car-insurance policies, 15 columns
(policy, purchase date, customer, fuel, vehicle segment, premium, 5 coverage flags,
customer gender / income group / region / marital status).

Implemented today: **`GET /api/policies`** → `{ "count": 1200, "data": [ ...policies ] }`

```bash
npm install
npm run dev        # auto-reload (nodemon)   |   npm start  for plain node
# open http://localhost:3000/api/policies
```

---

## 1. Current folder structure (small app)

```
backend-node/
├── server.js                 # entry point: starts listening
├── app.js                    # builds the Express app (no listen) -> testable
├── config/index.js           # reads .env once, exposes typed config
├── routes/
│   ├── index.js              # mounts all resource routers under /api
│   ├── policies.js           # URL + HTTP verb -> controller
│   └── hello.js
├── controllers/policyController.js  # HTTP in/out only
├── services/policyService.js        # business logic
├── repositories/policyRepository.js # data access (CSV today, DB tomorrow)
├── models/policy.js                 # CSV row -> clean API object
├── middlewares/errorHandlers.js     # 404 + central error handler
├── .env / .env.example / .gitignore
└── package.json
```

Request flow: `route → controller → service → repository → data source`.
Each layer only talks to the one below it.

---

## 2. The good practices, what they are, and why

| # | Practice | What it is | Why |
|---|----------|-----------|-----|
| 1 | **Layered architecture** (routes / controllers / services / repositories) | Each file has one job: routing, HTTP handling, business rules, data access. | You can change one layer without touching the others. Moving from CSV to PostgreSQL only rewrites `policyRepository.js`. Business logic is testable without HTTP. |
| 2 | **Separate `app.js` and `server.js`** | `app.js` exports the app; `server.js` calls `listen()`. | Tests (e.g. Supertest) import `app` without opening a port. |
| 3 | **Centralised config** (`config/index.js` + `.env`) | Env vars are read in one place, with defaults and type conversion. | No `process.env.X` scattered everywhere; one place to see what the app needs. Ports, paths and secrets change per environment without code changes. |
| 4 | **Never commit secrets** (`.env` in `.gitignore`, ship `.env.example`) | Real values stay local; the example documents the keys. | Leaked DB passwords/API keys are the #1 avoidable security incident. |
| 5 | **Map raw data to a clean model** (`models/policy.js`) | CSV headers like `" personal injury protection"` or `Customer_Income group` become `coverage.personalInjuryProtection`, `customer.incomeGroup`; strings become numbers/booleans; `1/16/2018` becomes `2018-01-16`. | The API contract is stable and clean even if the source file is messy or changes. Clients get correct types and unambiguous ISO dates. |
| 6 | **Use a real parser** (`csv-parse`), not `split(',')` | A tested library handles quotes, commas in values, BOMs, line endings. | Hand-rolled CSV parsing breaks on the first quoted field. |
| 7 | **Async, non-blocking I/O** (`fs/promises`) | File is read with `await`, not `readFileSync` per request. | Node is single-threaded; blocking calls freeze every other request. |
| 8 | **Cache read-only data** | CSV is parsed once and kept in memory. | 1200 rows ≈ trivial memory; avoids re-reading/parsing on every call. (Must be invalidated once you add writes — see §3.) |
| 9 | **Central error handling** | Controllers call `next(err)`; one middleware formats all errors; a 404 handler catches unknown routes. | Consistent JSON error shape for the frontend; no stack traces leaked to users in production; no duplicated try/catch formatting. |
| 10 | **Correct HTTP status codes** | 200 read, 201 created, 204 deleted, 400 bad input, 404 not found, 500 server error. | Clients (React, monitoring, caches) rely on codes, not on parsing messages. |
| 11 | **Consistent response envelope** | `{ count, data }` for success, `{ error: { message } }` for failure. | Frontend code handles every endpoint the same way; easy to add `page`, `limit` later. |
| 12 | **Version / prefix the API** (`/api`, later `/api/v1`) | All endpoints live under a common prefix. | Separates API from static files, lets you ship v2 without breaking v1 clients. |
| 13 | **Plural, noun-based REST URLs** | `/api/policies`, `/api/policies/:id` — verbs come from HTTP methods. | Predictable, self-documenting, matches what every developer expects. |
| 14 | **`dependencies` vs `devDependencies`** | `nodemon` is dev-only; `npm start` uses plain `node`. | Smaller, safer production installs. |
| 15 | **`const`, strict `require`s, no implicit globals** | The original code had `app = express()` / `router = ...` without `const` (accidental globals). | Implicit globals leak between modules and cause bugs that are hard to trace. |

---

## 3. Basic CRUD endpoints for this dataset (next steps)

Resource: **policy**, identified by `policyId`.

| Operation | Method & URL | Body | Success | Errors |
|-----------|--------------|------|---------|--------|
| List (✅ done) | `GET /api/policies` | – | 200 `{count, data}` | 500 |
| Read one | `GET /api/policies/:id` | – | 200 `{data}` | 404 |
| Create | `POST /api/policies` | policy JSON | 201 `{data}` + `Location` header | 400 invalid, 409 duplicate id |
| Replace / update | `PUT /api/policies/:id` (or `PATCH` for partial) | policy JSON | 200 `{data}` | 400, 404 |
| Delete | `DELETE /api/policies/:id` | – | 204 (no body) | 404 |

Useful query params for the list endpoint (the React data grid will need them):
`?page=1&limit=50`, `?region=North&fuel=CNG`, `?sort=-premium`.
Paginate early: sending all rows is fine for 1200, not for 1.2 million.

Practices that become necessary as soon as you add writes:

- **Validate input** with a schema library (`zod`, `joi`, `express-validator`) in a middleware before
  the controller. Example rules: `premium` positive integer, `fuel` in `["CNG","Petrol","Diesel"]`,
  `vehicleSegment` in `A|B|C`, region in `North|South|East|West`. *Why:* never trust the client; bad
  data corrupts everything downstream.
- **Don't write back to the CSV for real use** — concurrent writes corrupt it. Move to a database
  (SQLite for a demo, PostgreSQL for production) and import the CSV once with a seed script.
  Only the repository changes.
- **Security middleware:** `helmet` (secure headers), `cors` restricted to the frontend origin,
  `express-rate-limit`, body size limit on `express.json()`.
- **Tests:** Jest + Supertest against `app.js` for each endpoint (happy path + 400/404).
- **Logging:** `pino`/`morgan` instead of `console.log`, with request IDs.

---

## 4. How the folder structure should evolve with size

### Small (now — 1 resource, CSV/JSON, 1–2 devs)
Layer-based folders, as above. Simple and easy to navigate.

### Medium (several resources: policies, customers, claims… a real DB, auth)
Add tooling folders, keep layer-based or start grouping:

```
src/
├── server.js / app.js
├── config/
├── routes/        controllers/   services/   repositories/
├── models/        # ORM models (Prisma / Sequelize / Mongoose)
├── validators/    # zod/joi schemas per resource
├── middlewares/   # auth, validate, errorHandler, rateLimit
├── utils/         # logger, AppError class, pagination helper
└── db/            # connection, migrations, seeds (import data.csv here)
tests/
├── unit/          # services
└── integration/   # endpoints via supertest
```
Changes: move code into `src/`, add `validators/`, `db/` with migrations + seed, a custom `AppError`
class, auth middleware, a `tests/` folder, ESLint + Prettier, API docs (OpenAPI/Swagger).

### Large (many resources, several teams, long-lived product)
Switch from **layer-based** to **feature-based (modules)** — everything about one domain lives together:

```
src/
├── modules/
│   ├── policies/
│   │   ├── policy.routes.js
│   │   ├── policy.controller.js
│   │   ├── policy.service.js
│   │   ├── policy.repository.js
│   │   ├── policy.schema.js      # validation
│   │   └── policy.test.js
│   ├── customers/
│   └── claims/
├── shared/        # errors, logger, middlewares, utils used by all modules
├── config/
├── db/
└── app.js / server.js
```
Why: with 10+ resources, `controllers/` with 40 files becomes hard to work in; a feature folder can
be owned by one team, and later extracted into its own service if needed.
Also typical at this size: TypeScript, Docker + docker-compose, CI pipeline (lint, test, build),
health-check endpoint (`/health`), structured logging/monitoring, caching (Redis), background jobs,
and possibly NestJS, which enforces this modular structure for you.

**Rule of thumb:** start with layers, move to modules once a single change routinely touches files
in 4–5 different top-level folders.
