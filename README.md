# POC Automation

ระบบ Automation ที่ download เอกสารจากระบบ FDA อัตโนมัติผ่าน Playwright

**Stack:** Next.js · Nest.js · BullMQ · PostgreSQL · Redis · Docker

## Prerequisites

- Docker + Docker Compose
- pnpm (for local development)

## Quick Start

```bash
# 1. Setup environment
cp .env.example .env

# 2. Start database
make stack

# 3. Start app
make dev
```

## Development Commands

```bash
make help          # Show all commands
make dev           # Start frontend + backend via Docker
make stack         # Start PostgreSQL + Redis
make stack-down    # Stop database
make down          # Stop all services
make docker-logs   # View logs
```

## URLs (Development)

| Service    | URL                    |
|------------|------------------------|
| Frontend   | http://localhost:3000   |
| Backend    | http://localhost:3001   |
| PostgreSQL | localhost:5433         |
| Redis      | localhost:6379         |

## Project Structure

```
poc-automation/
├── backend/            ← Nest.js (API + Worker)
│   ├── src/
│   │   ├── prisma/     ← Prisma service
│   │   └── ...         ← Modules (jobs, automation, auth, etc.)
│   └── prisma/
│       └── schema.prisma
├── frontend/           ← Next.js (Dashboard)
│   └── src/
│       └── app/
├── docker-compose.yml
├── Makefile
└── .env.example
```

## Environment Variables

See `.env.example` for all available configuration options.
