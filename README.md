# GCE Fleet Management System (IFMS)

A full-stack fleet management web application inspired by **GCE Jordan's Integrated Fleet Management System (GCE-IFMS)**.

## Features

- **Clerk Authentication & 3-Role RBAC:** Powered by **Clerk (`@clerk/nextjs` v7)** with protected middleware routes (`/admin`, `/manager`, `/driver`), automatic SQLite linking by username, and fine-grained per-manager access control.
- **Admin Control & Reusable Access Roles (`/admin`):** Create custom reusable **Access Roles** (choosing any combination of the 6 manager modules), create new **Manager accounts** synced to both Clerk and SQLite, switch any manager's role in 1 click, and keep deletions synced two-way between `/admin` and Clerk Dashboard.
- **REST API + Interactive Swagger UI (`/api-docs`) & Postman:**
  - `GET /api/vehicles` (optional `?status=moving|idle|alert`)
  - `POST /api/vehicles/[id]/telemetry` (strictly validated live GPS `{ lat, lng, speed, fuel }` updates + automatic speeding, low-fuel, and geofence-exit alerts + active-trip trail recording)
  - `GET /api/trips` (optional `?driverId=...&limit=...`)
  - `GET /api/trips/[id]/trail` (lazy-loaded historical GPS route points using indexed `first_location_id` / `last_location_id` range lookup)
  - `GET /api/orders` (optional `?status=...`) & `POST /api/orders` (create trip requests with conflict checks)
  - `DELETE /api/orders/[id]` (cancel pending orders & release locked vehicles)
  - `GET /api/openapi` (OpenAPI 3.0.3 JSON spec — import directly into **Postman** or explore interactively at **`/api-docs`**; API session access restricted to `admin`/`manager` or `x-api-key`)
- **Driver Portal, My Trips & My Stats (`/driver`, `/driver/my-trips`, `/driver/my-stats`):**
  - **Full Trip Lifecycle:** `pending` → `approved` (*Waiting to Start*, vehicle stays Idle) → **Start Trip** (`in_progress`, live on map) → **Mark as Completed** (`completed`, accurate trip duration).
  - **My Trips:** Card-based trip history grouped by day with vertical `From → To` route line, search, `Last 30 days` filter, period chips, and trip details modal.
  - **My Stats:** KPI cards (`L / 100 km`), pure-SVG **Safety Score** ring (`0–100`), **Distance per trip** bar chart, ranked **Top destinations** progress bars, and `All time / 30 days / 7 days` filter.
- **Live Amman Fleet Map, Geofencing & Route Replay:** Interactive Leaflet + OpenStreetMap view with custom shape-coded vehicle pins, status colors, camera `flyTo`, live simulation engine, a **15 km Amman Geofence Zone** (Haversine distance math + automatic `geofence_exit` alerts), **live GPS polyline trails**, real Haversine trip distance calculation, and lazy-loaded **"Show Trip Trail"** historical route replay (powered by indexed `first_location_id` / `last_location_id` range queries on `vehicle_locations`).
- **Automated Test Suite (`npm test`):** Zero-dependency unit and live API integration tests built with Node's native `node:test` runner (`tests/dateFormat.test.mjs`, `tests/geofence.test.mjs`, `tests/api.test.mjs`).
- **Modular Data Layer (`lib/db/`) & Shared UI (`components/ui/`):** Cleanly separated by domain (`connection.js`, `vehicles.js`, `drivers.js`, `trips.js`, `orders.js`, `alerts.js`, `users.js`) with atomic `db.transaction(...)` order lifecycle writes, status transition guards, permanent per-driver alert attribution (`alerts.driver_id`), and reusable UI components (`DashboardCard`, `SmallButton`, `StatusBadge`, `FilterChips`, `FormError`, `DeleteButton`, `TripTrailButton`).
- **Fleet Directories, Reports & Validation:** Searchable/filterable **Drivers** and **Vehicles** with reusable `FormError` validation, paginated **Trip History**, and **Insights & Reports** with **CSV (Excel)** and **PDF** export.

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 18)
- **Authentication:** Clerk (`@clerk/nextjs` v7)
- **API & Docs:** Next.js Route Handlers, OpenAPI 3.0.3, Swagger UI (`/api-docs`)
- **Styling:** Tailwind CSS, Lucide Icons
- **Database:** SQLite (`better-sqlite3`) - modular `lib/db/` layer with demo fleet data
- **Mapping & Telemetry:** Leaflet & React-Leaflet (OpenStreetMap), Haversine Geofencing (`lib/geofence.js`)
- **Testing:** Node.js built-in test runner (`node:test` + `node:assert/strict`)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure environment variables:**
   Create a `.env.local` file in the project root:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   FLEET_API_KEY=gce-demo-api-key
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Run automated tests:**
   ```bash
   npm test
   ```
   *(Unit tests run offline instantly; live API integration tests run automatically when `npm run dev` is active on `http://localhost:3000`.)*

- **App:** [http://localhost:3000](http://localhost:3000)
- **Swagger UI:** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- **OpenAPI Spec (for Postman Import):** [http://localhost:3000/api/openapi](http://localhost:3000/api/openapi)

## Roles & Accounts

- **Admins:** Set `{"role": "admin"}` in the user's **Public metadata** in the Clerk Dashboard to access `/admin`.
- **Managers:** Created from `/admin` with a chosen **Access Role** (automatically synced to Clerk + SQLite), or set `{"role": "manager"}` in Clerk Public metadata.
- **Drivers:** New sign-ups default to `/driver`, or create them from **Drivers → + Add Driver**. Existing SQLite drivers auto-link when matching usernames sign in.
