# GCE Fleet Management System (IFMS)

A full-stack fleet management web application inspired by **GCE Jordan's Integrated Fleet Management System (GCE-IFMS)**.

## Features

- **Clerk Authentication & Role-Based Access:** Powered by **Clerk (`@clerk/nextjs` v7)** with protected middleware routes (`/manager`, `/driver`), automatic SQLite user linking by username, and role-based routing (`publicMetadata.role === "manager"` for Managers, default `"driver"` for Drivers).
- **Live Amman Fleet Map:** Interactive Leaflet + OpenStreetMap view with custom shape-coded vehicle pins (Truck, Van, Pickup, Sedan), status colors (`moving`, `idle`, `alert` with pulsing indicator), camera `flyTo`, and synced hover/selection with the Active Drivers panel.
- **Shared Fleet Pool & Movement Orders:** Drivers choose from available company vehicles to submit trip requests, locking the vehicle until approved/completed or rejected. Managers approve or reject requests from the dashboard or `/manager/orders`.
- **Live Simulation Engine:** Simulates live GPS movement, speed variations, fuel consumption (with auto-refill), idle pauses, and automatic speeding/low-fuel alerts.
- **Fleet Directories & Management:** Searchable/filterable **Drivers** (`/manager/drivers`) and **Vehicles** (`/manager/vehicles`) pages. Adding a new driver automatically creates their login account in both **Clerk** and **SQLite**.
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

- **Managers:** Set `{"role": "manager"}` in the user's **Public metadata** in the Clerk Dashboard to grant access to `/manager`.
- **Drivers:** New sign-ups default to `/driver`, and managers can create new driver accounts directly from **Drivers → + Add Driver** (automatically synced to Clerk). Existing SQLite drivers (e.g. `osama`, `sami`, `taleb`) auto-link when matching usernames sign in.
