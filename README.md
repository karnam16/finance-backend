# Finance Data Processing and Access Control Backend

A backend REST API for a finance dashboard with role-based access control, financial record management, and summary analytics.

## Tech Stack

- **Node.js + Express + TypeScript**
- **PostgreSQL** with raw `pg` queries
- **JWT** for authentication
- **Zod** for input validation
- **bcrypt** for password hashing

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd finance-backend
npm install
```

### 2. Create the database

```bash
createdb finance_db
psql -U postgres -d finance_db -f schema.sql
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/finance_db
JWT_SECRET=your_secret_key
PORT=5000
```

### 4. Run the server

```bash
npm run dev
```

Server starts at `http://localhost:5000`

---

## Roles

| Role | Permissions |
|------|------------|
| viewer | GET records, GET dashboard summary + recent |
| analyst | All viewer permissions + categories + trends |
| admin | Full access — create, update, delete records + manage users |

---

## API Reference

### Auth

```
POST /api/auth/register
Body: { name, email, password, role? }

POST /api/auth/login
Body: { email, password }
Returns: { token, user }
```

All other routes require: `Authorization: Bearer <token>`

### Users (Admin only)

```
GET    /api/users
PATCH  /api/users/:id/role    Body: { role: "viewer" | "analyst" | "admin" }
PATCH  /api/users/:id/status  Body: { status: "active" | "inactive" }
```

### Financial Records

```
POST   /api/records           (admin, analyst)
Body: { amount, type, category, date, notes? }

GET    /api/records           (all roles)
Query: ?type=income&category=Rent&from=2026-01-01&to=2026-03-31

PATCH  /api/records/:id       (admin, analyst)
DELETE /api/records/:id       (admin only)
```

### Dashboard

```
GET /api/dashboard/summary     → total income, expenses, net balance (all roles)
GET /api/dashboard/recent      → last 10 records (all roles)
GET /api/dashboard/categories  → totals per category (analyst, admin)
GET /api/dashboard/trends      → monthly income vs expenses (analyst, admin)
```

---

## Example Requests

### Register a user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"pass123","role":"admin"}'
```

### Create a record
```bash
curl -X POST http://localhost:5000/api/records \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount":50000,"type":"income","category":"Sales","date":"2026-04-01","notes":"Client payment"}'
```

### Get dashboard summary
```bash
curl http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer <token>"
```

---

## Assumptions

- Roles are assigned at registration or updated by admin later
- Inactive users cannot log in
- All amounts are stored as NUMERIC(12,2) — supports up to 10 billion
- Date field uses ISO format: `YYYY-MM-DD`
- No soft delete — records are permanently deleted

## Project Structure

```
src/
  config/       DB connection pool
  controllers/  Route handler logic
  middleware/   JWT auth + role checks
  routes/       Express routers
  types/        TypeScript interfaces
  utils/        JWT sign/verify helpers
  index.ts      App entry point
schema.sql      Database setup
```
