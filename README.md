# Care Connect

Smart Anganwadi Monitoring and Decision Support System for child nutrition, maternal care, learning progress and centre operations.

## Quick start

```bash
docker compose up --build
```

Open http://localhost:8080. The API runs at http://localhost:4000/api and Swagger UI is at http://localhost:4000/api-docs.

Demo credentials: `worker@careconnect.in` / `CareConnect@123` (Anganwadi Worker), `admin@careconnect.in` / `CareConnect@123` (Super Admin), or `parent@careconnect.in` / `CareConnect@123` (Parent).

## Local development

Start MySQL with `docker compose up mysql -d`, then in separate terminals run `npm install && npm run dev` in `server` and `client`. Copy each `.env.example` to `.env` if needed.

## Architecture

React 19 + TypeScript frontend communicates with an Express/Prisma REST API. Prisma owns the normalized MySQL schema; the risk engine converts measurements, attendance and overdue vaccinations into actionable alerts and recommendations. Socket.IO emits live notification events.

## Included capabilities

- JWT access/refresh authentication and role-aware dashboard navigation
- Child, pregnant woman and lactating mother beneficiary records
- Growth, nutrition, vaccination, attendance, ANC, learning and meal records
- Configurable weighted risk scoring and automated alerts
- Inventory, notifications, audit log, analytics and CSV/PDF-ready report endpoints
- Seeded realistic Anganwadi centre, staff, beneficiaries and records

## Key API routes

`POST /api/auth/login`, `POST /api/auth/refresh`, `GET /api/dashboard`, `GET|POST /api/beneficiaries`, `GET|POST /api/beneficiaries/:id/growth`, `GET /api/alerts`, `GET /api/analytics/overview`, `GET /api/reports/beneficiaries.csv`.
