# 📋 POC Automation — สรุปทั้งหมดที่ต้องทำ

> **เป้าหมาย:** สร้างระบบ Automation ที่ download เอกสารจากระบบ FDA อัตโนมัติผ่าน Playwright  
> **เวลา:** 2 ชั่วโมง | **Stack:** Next.js · Nest.js · BullMQ · PostgreSQL · Redis · Docker

---

## 🎯 Flow หลักของระบบ

```
กดปุ่ม "Auto Upload" → สร้าง Job → Redirect ไป Digital ID Login
→ Callback กลับ + ได้ Token → ส่ง Token ให้ Job → เข้า Queue
→ Playwright Worker ทำงาน → Download ไฟล์ → ส่ง Email แจ้ง
```

---

## 📦 สิ่งที่ต้อง Build ทั้งหมด

### 🏗️ Infrastructure (Phase 0 — 25 นาที)

| # | งาน | รายละเอียด |
|---|------|-----------|
| 1 | **docker-compose.yml** | PostgreSQL 16, Redis 7, API, Web, Worker, BullMQ Dashboard |
| 2 | **Nest.js API scaffold** | `apps/api/` — ติดตั้ง TypeORM, BullMQ, Socket.IO, Passport, Nodemailer, Playwright |
| 3 | **Next.js Web scaffold** | `apps/web/` — ติดตั้ง Socket.IO client, React Query, Axios |
| 4 | **Dockerfile x2** | API + Web containers |
| 5 | **.env.example** | ตัวแปรทั้งหมด (DB, Redis, Digital ID, SMTP, FDA Portal) |

---

### 🗄️ Database & Auth (Phase 1 — 20 นาที)

| # | งาน | รายละเอียด |
|---|------|-----------|
| 6 | **Entity: `users`** | id, email, name, google_id, avatar_url |
| 7 | **Entity: `jobs`** | id, user_id, title, document_type, file_path, status, retry_count, metadata, error_log |
| 8 | **Entity: `job_logs`** | id, job_id, level, message, context, stage |
| 9 | **Entity: `feature_flags`** | id, key, enabled, config |
| 10 | **TypeORM Migrations** | สร้างตารางทั้งหมด |
| 11 | **Digital ID Auth Config** | `GET /auth/digital-id/config` — ส่ง client_id + redirect_uri ให้ frontend |

---

### ⚡ Job Queue Core (Phase 2 — 30 นาที) ⭐ สำคัญที่สุด

| # | งาน | รายละเอียด |
|---|------|-----------|
| 12 | **POST `/jobs`** | สร้าง Job → status: `CREATED` → return job_id + redirect URL |
| 13 | **PATCH `/jobs/:id/activate`** | รับ access_token จาก frontend → encrypt → เก็บ DB → ส่งเข้า BullMQ |
| 14 | **GET `/jobs`** | List jobs + pagination + filter by status |
| 15 | **GET `/jobs/:id`** | Job detail + logs |
| 16 | **POST `/jobs/:id/retry`** | Manual retry |
| 17 | **DELETE `/jobs/:id`** | Cancel pending job |
| 18 | **BullMQ Producer** | Enqueue job เมื่อ activate, retry policy (3 attempts, exponential backoff) |
| 19 | **BullMQ Consumer (Worker)** | Pick job → Playwright → Download → Update status |
| 20 | **Playwright Service** | Launch browser → set Digital ID token → navigate FDA → download file |
| 21 | **Rate Limiter** | `@nestjs/throttler` — max 10 req / 10 sec per user |

#### Job Status Flow:
```
CREATED → AWAITING_AUTH → PENDING → PROCESSING → SUCCESS
                                               → FAILED → RETRY (max 3)
```

---

### 🔔 Real-time & Notifications (Phase 3 — 20 นาที)

| # | งาน | รายละเอียด |
|---|------|-----------|
| 22 | **Socket.IO Gateway** | Emit events: `job:status`, `job:log`, `job:complete`, `dashboard:refresh` |
| 23 | **Email Service** | Nodemailer — ส่ง email เมื่อ SUCCESS / FAILED (terminal) |
| 24 | **Email Template: Success** | "✅ Download สำเร็จ: {filename}" |
| 25 | **Email Template: Failure** | "❌ งานล้มเหลว: {title} — {error}" |
| 26 | **Logging Service** | บันทึก structured logs ลง `job_logs` table + console (dev) |

---

### 🖥️ Frontend (Phase 4 — 20 นาที)

| # | งาน | รายละเอียด |
|---|------|-----------|
| 27 | **หน้า Dashboard (`/`)** | Stats cards (Total, Queue, Done, Failed) + ปุ่ม "Auto Upload to FDA" |
| 28 | **Job Table** | ตารางรายการ — sortable, filterable, status badge, action buttons |
| 29 | **Recent Logs** | แสดง logs ล่าสุดแบบ real-time |
| 30 | **Auth Callback Page** | `/auth/callback` — รับ token จาก Digital ID → activate job → redirect กลับ dashboard |
| 31 | **Socket.IO Hook** | `useSocket()` — auto-refresh เมื่อ job status เปลี่ยน |
| 32 | **API Hook** | `useJobs()` — React Query สำหรับ CRUD jobs |

---

### 🎨 Polish (Phase 5 — 5 นาที)

| # | งาน | รายละเอียด |
|---|------|-----------|
| 33 | **Feature Flag Service** | DB-backed flags, `isEnabled(key)` check |
| 34 | **Health Checks** | Docker health check สำหรับทุก service |
| 35 | **Config Validation** | ตรวจสอบ .env vars ครบ |

---

## 📁 โครงสร้างโปรเจค

```
poc-automation/
├── docker-compose.yml
├── .env.example
├── apps/
│   ├── api/                    ← Nest.js (API + Worker)
│   │   ├── src/
│   │   │   ├── auth/           ← Digital ID config
│   │   │   ├── jobs/           ← CRUD + BullMQ + Socket.IO
│   │   │   ├── automation/     ← Playwright logic
│   │   │   ├── email/          ← Nodemailer + templates
│   │   │   ├── logs/           ← Structured logging
│   │   │   ├── feature-flags/  ← Feature flag service
│   │   │   └── entities/       ← TypeORM entities
│   │   └── Dockerfile
│   └── web/                    ← Next.js (Frontend)
│       ├── src/
│       │   ├── app/            ← Pages (dashboard, callback)
│       │   ├── components/     ← UI components
│       │   ├── hooks/          ← useSocket, useJobs
│       │   └── lib/            ← API client, socket client
│       └── Dockerfile
└── storage/
    ├── downloads/              ← ไฟล์ที่ download มา
    └── logs/                   ← Log files
```

---

## 🔢 สรุปจำนวนทั้งหมด

| หมวด | จำนวน |
|------|-------|
| Docker Services | **6** (postgres, redis, api, web, worker, bull-dashboard) |
| DB Tables | **4** (users, jobs, job_logs, feature_flags) |
| API Endpoints | **8** (6 jobs + 2 auth) |
| Nest.js Modules | **6** (auth, jobs, automation, email, logs, feature-flags) |
| Next.js Pages | **3** (dashboard, callback, job detail) |
| Frontend Components | **6** (StatsCards, JobTable, RecentLogs, Navbar, Badge, Button) |
| Socket.IO Events | **4** (job:status, job:log, job:complete, dashboard:refresh) |
| Email Templates | **2** (success, failure) |
| **รวมทั้งหมด** | **~35 items** |

---

## ⏱️ Timeline

```
0:00 ━━━━━━━━━━ 0:25  Phase 0: Docker + Scaffold
0:25 ━━━━━━━━ 0:45    Phase 1: DB + Auth
0:45 ━━━━━━━━━━━━ 1:15 Phase 2: ⭐ Job Queue + Playwright (CRITICAL)
1:15 ━━━━━━━━ 1:35    Phase 3: Socket.IO + Email + Logs
1:35 ━━━━━━━━ 1:55    Phase 4: Frontend Dashboard
1:55 ━━ 2:00           Phase 5: Polish
```

---

> [!TIP]
> **ถ้าเวลาไม่พอ** ตัดตามลำดับ:
> 1. ✅ **ต้องมี** — Docker + DB + Job Queue + Playwright + API
> 2. ✅ **ต้องมี** — Dashboard + Job Table
> 3. 🟡 **ควรมี** — Socket.IO + Email
> 4. 🔵 **มีก็ดี** — Feature Flags + BullMQ Dashboard UI
