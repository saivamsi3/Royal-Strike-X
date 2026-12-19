# ROYAL STRIKE-X — Technical Architecture

## 1. Approved stack

| Layer | Technology |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS, Tailwind CSS |
| Frontend features | Angular Router, Reactive Forms, HttpClient, Signals where useful, guards, interceptors |
| Backend | Node.js, Express.js, TypeScript, REST APIs |
| Authentication | JWT and bcrypt |
| Database | PostgreSQL via `pg`, raw parameterized SQL |
| Development | VS Code, OpenCode, Git/GitHub, Postman, PostgreSQL/pgAdmin |

**Prohibited:** Prisma, Drizzle, Sequelize, TypeORM, other ORMs, Supabase, Next.js and Firebase as the primary database.

## 2. High-level system

```text
Browser
  |
  v
Angular SPA (frontend)
  |  HTTPS / JSON REST requests
  v
Express API (backend)
  |-- Routes
  |-- Middleware (auth, role, validation, errors)
  |-- Controllers
  |-- Services (business rules)
  |-- Repositories / SQL modules
  |
  v
PostgreSQL (via pg pool)

Optional later integrations:
Razorpay | Email provider | Maps
```

Angular handles presentation and user interaction. Express validates requests and enforces business rules. PostgreSQL is the source of truth for users, inventory, bookings, payments and orders.

## 3. Repository layout

```text
Royal-Strike-X/
├── AGENTS.md
├── plan.md
├── architecture.md
├── design.md
├── README.md
├── .gitignore
├── frontend/
│   ├── public/
│   └── src/
│       └── app/
│           ├── core/
│           │   ├── services/
│           │   ├── guards/
│           │   ├── interceptors/
│           │   └── constants/
│           ├── shared/
│           │   ├── components/
│           │   ├── models/
│           │   ├── pipes/
│           │   └── directives/
│           ├── layouts/
│           │   ├── main-layout/
│           │   ├── auth-layout/
│           │   └── admin-layout/
│           └── features/
│               ├── auth/
│               ├── home/
│               ├── turf/
│               ├── booking/
│               ├── store/
│               ├── cart/
│               ├── orders/
│               ├── dashboard/
│               ├── profile/
│               └── admin/
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── routes/
│       ├── middleware/
│       ├── services/
│       ├── validators/
│       ├── utils/
│       ├── uploads/
│       ├── database/
│       ├── app.ts
│       └── server.ts
├── database/
│   ├── schema/
│   ├── migrations/
│   ├── seeds/
│   └── queries/
└── docs/
    ├── project-roadmap.md
    ├── todo-checklist.md
    └── api-documentation.md
```

Angular CLI owns the generated Angular configuration and bootstrap files. Do not hand-create or replace CLI-generated files without checking the installed Angular version and workspace.

## 4. Backend request flow

1. Route receives the HTTP request.
2. Middleware handles authentication, role checks and request validation.
3. Controller translates HTTP input/output and calls a service.
4. Service applies business rules and coordinates database work.
5. SQL/repository module executes parameterized queries using `pg`.
6. Controller returns an appropriate HTTP status and JSON response.
7. Central error middleware formats unexpected errors without leaking secrets.

Keep SQL and business logic out of route definitions. Keep controllers thin.

## 5. Database design baseline

Initial entities from the product scope:

- `users`
- `turfs`
- `turf_images`
- `turf_slots`
- `bookings`
- `categories`
- `products`
- `product_images`
- `cart_items`
- `orders`
- `order_items`
- `reviews`

Add payment/coupon or other tables when those features are designed in their phase. Define exact columns, types, indexes, constraints and delete/update behavior during Phase 3; do not guess business rules prematurely.

### Data integrity rules

- Use primary and foreign keys.
- Use constraints for valid quantities, prices, statuses and relationships.
- Add indexes for common lookups and joins.
- Use parameterized SQL for every user-influenced value.
- Use transactions for booking, cancellation, checkout and inventory changes.
- Prevent overlapping/double bookings at the database level as well as in service logic.
- Calculate prices and verify inventory on the backend; never trust client totals.
- Store passwords only as bcrypt hashes.
- Keep secrets in environment variables.

## 6. API conventions

- Prefix REST endpoints with `/api`.
- Use nouns and HTTP methods consistently.
- Return JSON with predictable success/error shapes.
- Use correct status codes and validate query, path and body inputs.
- Document every implemented endpoint in `docs/api-documentation.md`.
- Do not publish a route in the docs until it exists and has been tested.

Suggested response shape (adapt consistently):

```json
{
  "success": true,
  "data": {},
  "message": "Optional human-readable message"
}
```

Error shape:

```json
{
  "success": false,
  "message": "Safe error message",
  "errors": []
}
```

## 7. Security baseline

- Hash passwords with bcrypt.
- Verify JWTs on protected backend routes.
- Enforce authorization on the server; Angular guards are not security boundaries.
- Configure Helmet, CORS allowlists and rate limiting.
- Validate and normalize incoming data.
- Use parameterized SQL.
- Validate upload type, size and filename; do not trust supplied MIME types alone.
- Never expose stack traces, secrets or database credentials to clients.
- Use HTTPS and secure token/cookie handling appropriate to the deployment design.

## 8. Real-time and external services

Razorpay, email and maps are later-phase integrations. Keep them behind service boundaries and environment configuration. Payment success must be verified server-side.

**Per user decision (2026-11-15): no Socket.IO or any socket/WebSocket library is
used in this project.** Slot availability is always checked against the
database over regular REST requests; the frontend refreshes availability by
polling the availability API.

## 9. Architecture change policy

Do not introduce an ORM, hosted backend dependency or a different framework. If a change to the approved architecture becomes necessary, explain the trade-off and obtain user approval before implementing it.
