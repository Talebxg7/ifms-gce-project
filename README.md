# GCE Fleet Management System (IFMS)

A full-stack fleet management web application inspired by **GCE Jordan's Integrated Fleet Management System (GCE-IFMS)**.

## Features

- **Clerk Authentication & 3-Role RBAC:** Powered by **Clerk (`@clerk/nextjs` v7)** with protected middleware routes (`/admin`, `/manager`, `/driver`), automatic SQLite linking by username, and fine-grained per-manager access control.
- **Admin Control & Reusable Access Roles (`/admin`):** Create custom reusable **Access Roles** (choosing any combination of the 6 manager modules), create new **Manager accounts** synced to both Clerk and SQLite, switch any manager's role in 1 click, and keep deletions synced two-way between `/admin` and Clerk Dashboard.
- **Driver Portal, My Trips & My Stats (`/driver`, `/driver/my-trips`, `/driver/my-stats`):**
  - **Full Trip Lifecycle:** `pending` → `approved` (*Waiting to Start*, vehicle stays Idle) → **Start Trip** (`in_progress`, live on map) → **Mark as Completed** (`completed`, accurate trip duration).
  - **My Trips:** Card-based trip history grouped by day with vertical `From → To` route line, search, `Last 30 days` filter, period chips, and trip details modal.
  - **My Stats:** KPI cards (`L / 100 km`), pure-SVG **Safety Score** ring (`0–100`), **Distance per trip** bar chart, ranked **Top destinations** progress bars, and `All time / 30 days / 7 days` filter.
- **Live Amman Fleet Map:** Interactive Leaflet + OpenStreetMap view with custom shape-coded vehicle pins (Truck, Van, Pickup, Sedan), status colors (`moving`, `idle`, `alert` with pulsing indicator), camera `flyTo`, and synced hover/selection with the Active Drivers panel.
- **Live Simulation Engine:** Simulates live GPS movement, speed variations, fuel consumption (with auto-refill), idle pauses, and automatic speeding/low-fuel alerts.
- **Fleet Directories & Validation:** Searchable/filterable **Drivers** (`/manager/drivers`) and **Vehicles** (`/manager/vehicles`) pages with client & server validation and clear error banners (`FormError`).
- **Trip History & Reports:** Filterable, paginated **Trip History** (`/manager/trips`), **Insights & Reports** (`/manager/reports`) with **CSV (Excel)** and **PDF** export, plus dedicated single-trip and all-time driver reports.

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 18)
- **Authentication:** Clerk (`@clerk/nextjs` v7)
- **Styling:** Tailwind CSS, Lucide Icons
- **Database:** SQLite (`better-sqlite3`) - includes demo fleet data
- **Mapping:** Leaflet & React-Leaflet (OpenStreetMap)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure Clerk environment variables:**
   Create a `.env.local` file in the project root with your Clerk keys:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Roles & Accounts

- **Admins:** Set `{"role": "admin"}` in the user's **Public metadata** in the Clerk Dashboard to access `/admin` (create Access Roles & Manager accounts).
- **Managers:** Created from `/admin` with a chosen **Access Role** (automatically synced to Clerk + SQLite), or set `{"role": "manager"}` in Clerk Public metadata.
- **Drivers:** New sign-ups default to `/driver`, and managers can create new driver accounts from **Drivers → + Add Driver** (automatically synced to Clerk). Existing SQLite drivers auto-link when matching usernames sign in.
