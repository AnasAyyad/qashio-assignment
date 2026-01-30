# Qashio Expense Tracker

A full-stack expense tracker built with NestJS + Next.js. It includes auth, transactions, categories, budgets, reports, and real-time budget alerts.

## What’s Included

Backend (NestJS + TypeORM + Postgres)

- JWT auth (signup/login/me)
- Transactions CRUD with filters, sorting, and pagination
- Categories CRUD with validation and unique name per user
- Budgets with period logic, validation, and usage calculations
- Budget alerts (stored + unread/read) with SSE stream
- Reports API:
  - Summary (income/expense/net by date range)
  - Category breakdown
  - Trends (income vs expense over time)
- Swagger docs

Frontend (Next.js + MUI + React Query)

- Auth (login/signup) with form validation
- Transactions list + create/edit dialog
- Categories list + create/edit dialog
- Budgets list + create/edit dialog
- Budget alerts:
  - Unread count badge in sidebar
  - Red dot on affected budgets
  - Auto mark-as-read on open
- Reports section (3 pages with shared filters)
  - Summary cards
  - Category breakdown bars
  - Trend chart with markers/tooltips

## Pages & Navigation

Main pages

- /transactions
- /categories
- /budgets
- /reports/summary
- /reports/categories
- /reports/trends

How to use

- Login or signup
- Use the sidebar to switch modules
- Tables support server-side pagination/sorting/filters
- Create or edit items via the dialogs

## Alerts Flow (Budget Over‑Spend)

- New completed expense triggers budget checks (Kafka consumer)
- Alert is stored and streamed via SSE
- Frontend listens and refreshes unread alerts
- Sidebar badge shows unread count

## Run Locally

```bash
docker-compose up --build
```

Services

- Frontend: http://localhost:4000
- Backend API: http://localhost:3000/api
- Swagger: http://localhost:3000/docs

## Notes

- Unit tests are skipped due to time constraints.
