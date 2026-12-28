# GCE Fleet Management System (IFMS)

A full-stack fleet management web app inspired by **GCE Jordan's Integrated Fleet Management System (GCE-IFMS)**.

**Live Demo:** https://ifms-gce-project.onrender.com  
**API Docs (Swagger UI):** https://ifms-gce-project.onrender.com/api-docs

---

## Key Features

- **Role-Based Access Control (Clerk Auth):** Three roles  **Admin** (`/admin`), **Manager** (`/manager`), and **Driver** (`/driver`) Same password for all users = demo1234 . Admins can create custom **Access Roles**, manage manager accounts, and control which pages each manager can see.
- **Live Fleet Map & Geofencing:** Interactive OpenStreetMap view of Amman with live vehicle pins, a **15 km Amman geofence** (auto-alerts when a vehicle exits, speeds, or runs low on fuel), and a live movement simulator.
- **GPS Route Tracking & Trip Replay:** Records active trip GPS points, calculates real trip distance using the **Haversine formula**, and lets managers and drivers replay any completed route with **"Show Trip Trail"** (using indexed `first_location_id` / `last_location_id` lookups).
- **Full Trip Lifecycle:** Drivers request a vehicle → Managers approve/reject → Drivers click **Start Trip** → live tracking begins → Drivers mark the trip **Completed** and return the vehicle to the shared fleet.
- **Driver Portal & Analytics:** Clean **My Trips** history, **My Stats** dashboard (Safety Score, fuel efficiency, top destinations), plus Manager **Insights & Reports** with **CSV** and **PDF** export.
- **REST API + Swagger UI + Tests:** 7 REST endpoints documented with OpenAPI 3.0.3 (`/api-docs`), Postman-ready, and covered by an automated test suite (`npm test`).

---

## REST API Overview

Authenticate with a Manager/Admin session or the `x-api-key` header.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/vehicles` | List vehicles (optional `?status=moving\|idle\|alert`) |
| `POST` | `/api/vehicles/[id]/telemetry` | Push live GPS `{ lat, lng, speed, fuel }` & trigger alerts |
| `GET` | `/api/trips` | List completed trips (optional `?driverId=&limit=`) |
| `GET` | `/api/trips/[id]/trail` | Load saved GPS trail points for a completed trip |
| `GET` | `/api/orders` | List movement orders (optional `?status=`) |
| `POST` | `/api/orders` | Create a new trip request |
| `DELETE` | `/api/orders/[id]` | Cancel a pending order and release the vehicle |
| `GET` | `/api/openapi` | OpenAPI 3.0.3 JSON spec (import into Postman) |

---

## Tech Stack

- **Frontend & Backend:** Next.js 15 (App Router, React 18), Tailwind CSS, Lucide Icons
- **Auth:** Clerk (`@clerk/nextjs`)
- **Database:** SQLite (`better-sqlite3`) with modular `lib/db/` layer & atomic transactions
- **Maps:** Leaflet & React-Leaflet (OpenStreetMap)
- **Testing:** Node.js built-in test runner (`node:test`)

---

## Running Locally

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Add `.env.local`:**
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   FLEET_API_KEY=gce-demo-api-key
   ```

3. **Start the app:**
   ```bash
   npm run dev
   ```

4. **Run tests:**
   ```bash
   npm test
   ```
