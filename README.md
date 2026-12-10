# GCE Fleet Management System (IFMS Demo)

A full-stack fleet management web application inspired by **GCE Jordan's Integrated Fleet Management System (GCE-IFMS)**.

## Features

- **Role-Based Authentication:** Custom session-based auth with salted `scrypt` password hashing, `httpOnly` cookies, and separate portals for **Managers** (`/manager`) and **Drivers** (`/driver`).
- **Live Amman Fleet Map:** Interactive Leaflet + OpenStreetMap view with custom shape-coded vehicle pins (Truck, Van, Pickup, Sedan), status colors (`moving`, `idle`, `alert` with pulsing indicator), camera `flyTo`, and synced hover/selection with the Active Drivers panel.
- **Shared Fleet Pool & Movement Orders:** Drivers choose from available company vehicles to submit trip requests, locking the vehicle until approved/completed or rejected. Managers approve or reject requests from the dashboard or `/manager/orders`.
- **Live Simulation Engine:** Simulates live GPS movement, speed variations, fuel consumption (with auto-refill), idle pauses, and automatic speeding/low-fuel alerts.
- **Fleet Directories & Management:** Searchable/filterable **Drivers** (`/manager/drivers`) and **Vehicles** (`/manager/vehicles`) pages with modals to add new drivers (with login accounts) and register new vehicles.
- **Trip History & Reports:** Filterable, paginated **Trip History** (`/manager/trips`), **Insights & Reports** (`/manager/reports`) with **CSV (Excel)** and **PDF** export, plus dedicated single-trip and all-time driver reports.

## Tech Stack

- **Framework:** Next.js 14 (App Router, React 18)
- **Styling:** Tailwind CSS, Lucide Icons
- **Database:** SQLite (`better-sqlite3`) — automatically created and seeded on first run
- **Mapping:** Leaflet & React-Leaflet (OpenStreetMap)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Accounts

All demo accounts use the password **`demo1234`**:

- **Manager:** `manager`
- **Drivers:** `ahmad`, `omar`, `khaled`, `yousef`, `sami`, `hani`, `faris`, `tariq`
