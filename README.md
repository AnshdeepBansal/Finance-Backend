# Finance Dashboard Backend

A production-oriented Express backend for a personal finance dashboard. It uses SQLite through Prisma for persistence, JWT + bcryptjs for authentication, and Zod for request validation. The codebase is organized by feature module so auth, users, records, and dashboard logic stay isolated and easy to evolve.

## Tech Stack

- Node.js 20 LTS or newer
- Express 5.2.1
- Prisma 6.16.2
- @prisma/client 6.16.2
- jsonwebtoken 9.0.3
- bcryptjs 3.0.3
- Zod 4.3.6
- cors 2.8.6
- helmet 8.1.0
- morgan 1.10.1
- dotenv 17.4.0
- nodemon 3.1.14

## Setup

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `.env`.
4. Run the initial migration:
   ```bash
   npm run db:migrate
   ```
5. Seed the database:
   ```bash
   npm run db:seed
   ```
6. Start the API:
   ```bash
   npm run dev
   ```
7. Optional: open Prisma Studio to inspect the data:
   ```bash
   npm run db:studio
   ```

To run the backend in Docker:

```bash
docker compose up --build
```

If you want the seeded sample data inside the container database, run:

```bash
docker compose exec api npm run db:seed
```

## Environment Variables

```bash
PORT=3000
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-this-to-a-long-random-secret"
JWT_EXPIRES_IN="7d"
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
```

Note: the checked-in `.env.example` keeps the placeholder secret, but the live `.env` must use a real secret or startup will fail.

## Seed Credentials

| Email | Password | Role |
|---|---|---|
| admin@example.com | admin123 | ADMIN |
| analyst@example.com | analyst123 | ANALYST |
| viewer@example.com | viewer123 | VIEWER |

## API Reference

| Method | Path | Auth | Role | Description |
|---|---|---:|---|---|
| GET | /api/health | No | - | Service health check |
| POST | /api/auth/login | No | - | Authenticate a user and return a JWT |
| GET | /api/users | Yes | ADMIN | List all users |
| POST | /api/users | Yes | ADMIN | Create a user |
| GET | /api/users/:id | Yes | ADMIN or self | Fetch one user profile |
| PATCH | /api/users/:id | Yes | ADMIN | Update user name or status |
| DELETE | /api/users/:id | Yes | ADMIN | Soft deactivate a user |
| PATCH | /api/users/:id/role | Yes | ADMIN | Update a user role |
| GET | /api/records | Yes | ANALYST, ADMIN | List financial records with filters |
| POST | /api/records | Yes | ADMIN | Create a financial record |
| GET | /api/records/:id | Yes | ANALYST, ADMIN | Fetch one record |
| PATCH | /api/records/:id | Yes | ADMIN | Update a financial record |
| DELETE | /api/records/:id | Yes | ADMIN | Soft delete a financial record |
| GET | /api/dashboard/summary | Yes | ANALYST, ADMIN | Return income, expenses, net balance, and record count |
| GET | /api/dashboard/categories | Yes | ANALYST, ADMIN | Return grouped category totals |
| GET | /api/dashboard/trends | Yes | ANALYST, ADMIN | Return monthly income and expense trends |
| GET | /api/dashboard/recent | Yes | ANALYST, ADMIN | Return recent activity with user info |
| GET | /api/dashboard/category-list | Yes | ANALYST, ADMIN | Return the distinct category list |

## Request And Response Examples

### Login

Request:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

Response:

```json
{
  "status": "success",
  "data": {
    "token": "<jwt-token>",
    "user": {
      "id": "...",
      "email": "admin@example.com",
      "name": "Admin User",
      "role": "ADMIN",
      "status": "ACTIVE",
      "createdAt": "2026-04-05T18:48:55.963Z",
      "updatedAt": "2026-04-05T18:48:55.963Z"
    }
  }
}
```

### List Records

Request:

```bash
curl http://localhost:3000/api/records \
  -H "Authorization: Bearer <jwt-token>"
```

Response:

```json
{
  "status": "success",
  "data": {
    "data": [
      {
        "id": "...",
        "userId": "...",
        "amount": 9200,
        "type": "INCOME",
        "category": "salary",
        "date": "2026-04-05T18:48:55.963Z",
        "notes": "Monthly salary",
        "deletedAt": null,
        "createdAt": "2026-04-05T18:48:55.963Z",
        "updatedAt": "2026-04-05T18:48:55.963Z"
      }
    ],
    "total": 15,
    "page": 1,
    "limit": 20,
    "totalPages": 1
  }
}
```

### Dashboard Summary

Request:

```bash
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer <jwt-token>"
```

Response:

```json
{
  "status": "success",
  "data": {
    "totalIncome": 25210,
    "totalExpenses": 3825,
    "netBalance": 21385,
    "recordCount": 15
  }
}
```

## Role Permissions Matrix

| Action | VIEWER | ANALYST | ADMIN |
|---|---:|---:|---:|
| View dashboard | - | ✓ | ✓ |
| List records | - | ✓ | ✓ |
| Create/edit records | - | - | ✓ |
| Manage users | - | - | ✓ |

## Error Response Format

All errors follow the same envelope:

```json
{
  "status": "error",
  "message": "Something went wrong",
  "errors": []
}
```

Examples:

Validation error:

```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": [
    {
      "path": "email",
      "message": "Invalid email address"
    }
  ]
}
```

Unauthorized error:

```json
{
  "status": "error",
  "message": "Invalid or expired token"
}
```

Conflict error:

```json
{
  "status": "error",
  "message": "Already exists"
}
```

## Design Decisions And Tradeoffs

- SQLite was chosen for simplicity and zero infrastructure overhead. It is ideal for local development and demos, and the Prisma layer makes a later move to PostgreSQL straightforward.
- Soft deletes are used for financial records so historical activity is preserved and recoverable. This is especially useful for auditability and debugging user actions.
- The codebase uses a module-based structure instead of a layer-only structure. Auth, users, records, and dashboard logic stay grouped together, which keeps changes localized and easier to reason about.
- RBAC is implemented with a `role` enum on the `User` model rather than a separate permissions table. That keeps the authorization model simple for the current scope and avoids extra joins and seed complexity.

## What Would Change In Production

- Replace SQLite with PostgreSQL and add connection pooling.
- Move secrets to a managed secret store instead of `.env` files.
- Add refresh tokens, token revocation, and stronger session management.
- Add rate limiting, request tracing, and structured logging.
- Add automated tests for services, controllers, and authorization rules.
- Add audit logging for user management and record mutations.
- Add CI/CD checks for linting, migration validation, and database seeding.
- Add observability with metrics, dashboards, and alerting.

## Notes

- Controllers return a consistent success envelope: `{ status: 'success', data: ... }`.
- Prisma is used as a singleton client in the app runtime.
- All routes are authenticated unless the endpoint is explicitly public, such as `/api/health` and `/api/auth/login`.
