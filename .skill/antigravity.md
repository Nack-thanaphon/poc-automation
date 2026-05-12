# POC Automation — Project Skills & Conventions

## 📋 Project Overview
- **Name:** poc-automation
- **Purpose:** ระบบ Automation ที่ download เอกสารจากระบบ FDA อัตโนมัติผ่าน Playwright
- **Repo:** git@github.com:Nack-thanaphon/poc-automation.git

## 🏗️ Tech Stack
- **Backend:** Nest.js 10 + Prisma ORM + BullMQ + Socket.IO + Playwright
- **Frontend:** Next.js 14 + React 18 + TailwindCSS + React Query + Axios
- **Database:** PostgreSQL 16
- **Queue:** Redis 7 + BullMQ
- **Container:** Docker + Docker Compose
- **Package Manager:** pnpm

## 📁 Project Structure
```
poc-automation/
├── backend/                ← Nest.js API + Worker
│   ├── src/
│   │   ├── prisma/         ← Prisma service
│   │   ├── app.module.ts   ← Root module
│   │   ├── app.controller.ts
│   │   └── main.ts
│   └── prisma/
│       └── schema.prisma   ← Database schema
├── frontend/               ← Next.js Web
│   └── src/
│       └── app/
│           └── (pages)/    ← Route group
├── docker-compose.yml
├── Makefile
└── .env.example
```

## 🔧 Development Commands
```bash
make dev          # Start frontend + backend via Docker
make stack        # Start PostgreSQL + Redis
make stack-down   # Stop database
make down         # Stop all services
```

## 📐 Coding Conventions

### Backend (Nest.js)
- Use `pnpm` as package manager
- Prisma ORM for database access (NOT TypeORM — despite summary.md mentioning TypeORM)
- Module-based architecture: each feature has its own module/, controller, service
- Use `@nestjs/config` for environment variables
- Use SWC for fast compilation (`nest start -b swc --watch`)

### Frontend (Next.js)
- App Router with route groups `(pages)/`
- TailwindCSS for styling (already configured)
- React Query (`@tanstack/react-query`) for server state
- Zustand for client state
- Vitest for testing

### Docker
- Container names: `poc-*` prefix
- Network: `poc-network`
- Ports: Frontend=3000, Backend=3001, Postgres=5433, Redis=6379

### Naming
- Files: kebab-case (e.g., `playwright-image.service.ts`)
- Classes: PascalCase (e.g., `PlaywrightImageService`)
- Variables: camelCase
- Database tables: snake_case

## ⚠️ Important Notes
- Always write plans before executing major changes
- Keep the codebase lean — remove unused code immediately
- The original repo was cloned from a "Tapon" project — remove all Tapon-specific code
- Prisma is used (NOT TypeORM as mentioned in summary.md)
