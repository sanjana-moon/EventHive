# EventHive — Event & Ticket Booking Platform API

A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

Built with **Node.js**, **TypeScript (strict)**, **Express 5**, and **PostgreSQL (`pg` Pool)** using raw parameterized SQL — no ORMs.

---

## 🔗 Links

- **GitHub Repository:** https://github.com/sanjana-moon/EventHive
- **Live Deployment:** https://event-hive-wheat.vercel.app

---

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| Node.js (LTS) | Runtime |
| TypeScript (`strict: true`) | Type-safe development |
| Express 5.x | HTTP framework |
| PostgreSQL + `pg` Pool | Relational database (native driver, no ORM) |
| bcrypt | Password hashing (10 salt rounds) |
| jsonwebtoken | Stateless JWT authentication |
| Zod | Request body validation |
| tsup | Production bundling |
| Vercel | Cloud deployment |

---

## 🏗️ Architecture & Folder Structure

Feature-based modular & layered architecture (route → controller → service → database):

```text
src/
├── app.ts
├── server.ts
├── config/
│   ├── index.ts
│   └── db.ts
├── middleware/
│   ├── index.d.ts
│   ├── auth.ts
│   ├── globalErrorHandler.ts
│   ├── logger.ts
│   └── validateRequest.ts
├── types/
│   └── index.ts
├── utils/
│   ├── AppError.ts
│   ├── asyncHandler.ts
│   └── sendResponse.ts
└── modules/
    ├── auth/
    │   ├── auth.controller.ts
    │   ├── auth.route.ts
    │   ├── auth.service.ts
    │   └── auth.validation.ts
    ├── event/
    │   ├── event.controller.ts
    │   ├── event.route.ts
    │   ├── event.service.ts
    │   └── event.validation.ts
    └── booking/
        ├── booking.controller.ts
        ├── booking.route.ts
        ├── booking.service.ts
        └── booking.validation.ts