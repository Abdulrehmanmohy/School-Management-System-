<div align="center">

  <img src="./public/icon.svg" alt="School Management System Logo" width="88" height="88" />

  <h1>School Management System</h1>

  <p>
    <strong>A modern, responsive, PWA-ready School Management System built with React, TypeScript, Tailwind CSS, Express, Drizzle ORM, and PostgreSQL (Cloud SQL &amp; Supabase compatible) — with instant <code>localStorage</code> fallback.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-1E3A8A?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/PostgreSQL-Cloud_SQL_%7C_Supabase-10B981?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/PWA-Installable-F59E0B?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Ready" />
  </p>

</div>

---

## Overview

**School Management System** streamlines daily academic and front-office operations for Pakistani schools (**PKR `Rs.`**). It includes role-based access control (**Admin / Principal**, **Reception / Clerk**, and **Teacher**), printable fee receipts, 1-click WhatsApp parent and driver communication, staff payroll tracking, transport management, notice boards, and a mobile-first attendance tracker.

It runs immediately out of the box with **3 quick demo login buttons** backed by `localStorage`, and seamlessly syncs to **PostgreSQL (Cloud SQL)** when authenticated with Google Sign-In. A standalone Supabase-compatible [`schema.sql`](./schema.sql) is also included for quick SQL Editor setup.

---

## Key Features (All 8 Screens)

| Screen | Description | Access |
| :--- | :--- | :--- |
| **1. Login** | Email/password form, **3 quick demo buttons** (`Admin`, `Reception`, `Teacher`), and **Google Sign-In** for live PostgreSQL sync. | All |
| **2. Dashboard** | Live KPIs (**Total Strength**, **Monthly Invoice vs Collected**, **Pending Annual Fund**, **Staff Salaries**, **Today's Attendance**), 6-month collection bar chart, recent fee payments, and quick actions. | Admin, Reception *(hides Staff Salaries)* |
| **3. Students & Admissions** | Search, class category filters (`Playgroup`, `Nursery`, `Prep`, `Class 1–10`), Add/Edit student side panel, profile modal, and Bus Route assignment. | Admin, Reception |
| **4. Fee & Annual Fund Tracker** | All/Paid/Unpaid tabs, 1-click **Mark Paid**, printable **PDF Fee Receipt**, and green 1-click **WhatsApp (`wa.me`)** reminders pre-filled with student name & due PKR amount. | Admin, Reception |
| **5. Staff & Salaries** | Add & Edit staff members, `Active` / `Upgraded` / `Terminated` tags, advance/deduction calculation, net payable summary, and 1-click payroll status toggle. | **Admin Only** |
| **6. Transport & Bus Routes** | Route cards with live student counts, vehicle details, assigned student drawer, and real **Call (`tel:`)** & **WhatsApp (`wa.me`)** driver actions. | Admin, Reception |
| **7. Notices & Events** | Campus **OPEN / CLOSED** toggle banner plus Create, Edit, and Delete cards for Urgent, Exam, Holiday, and Event circulars. | Admin, Reception |
| **8. Mobile Teacher Attendance** | PWA mobile-first layout with large **P / A / L** toggles, Mark All Present, Student Leave Form, **WhatsApp absent alerts**, and live **Submit Attendance** sync to the Dashboard. | All *(Teacher locked to this screen)* |

---

## Role-Based Access Control (RBAC)

- **Admin / Principal**: Full access to all 8 screens, including Staff & Salaries payroll and salary KPIs.
- **Reception / Clerk**: Access to Dashboard, Students, Fees, Receipts, WhatsApp reminders, Transport, Notices, and Attendance view. **Staff & Salaries** navigation, routes, and salary KPIs are hidden and blocked on both client and server.
- **Teacher**: Locked exclusively to the **Mobile Attendance** screen with Sign Out only in the header drawer.

---

## Design System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Background | `#F4F7FB` | Soft canvas page background |
| Surface | `#FFFFFF` | Cards, tables, receipts, modals |
| Primary | `#1E3A8A` | Deep Royal Blue sidebar, headers, primary actions |
| Paid / Success | `#10B981` | Paid badges, WhatsApp CTAs, Present toggles |
| Due / Error | `#EF4444` | Unpaid badges, Absent toggles, Urgent notices |
| Holiday / Warning | `#F59E0B` | Pending states, Leave toggles, Holiday cards |

**Typography**: `Red Hat Text` (headings), `Instrument Sans` (body & UI labels), `Spline Sans Mono` (roll numbers, receipt codes & phone numbers).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React (`lucide-react`)
- **Backend**: Node.js, Express 4, Drizzle ORM, `pg` (node-postgres)
- **Authentication**: Firebase Auth (Google Sign-In) & Firebase Admin SDK token verification
- **Database**: PostgreSQL (Google Cloud SQL ready + standalone Supabase [`schema.sql`](./schema.sql)) + `localStorage` fallback
- **PWA**: `vite-plugin-pwa` (Workbox offline caching, `manifest.webmanifest`, `any` & `maskable` PNG icons, iOS `apple-touch-icon`, install prompt, offline status indicator)

---

## Project Structure

```text
├── public/                     # PWA icons (SVG, 192px, 512px, maskable, apple-touch-icon)
├── src/
│   ├── components/             # AppShell, ToastBanner, PWAInstallButton, OfflineIndicator
│   ├── context/                # SchoolContext (RBAC, state, localStorage + API sync)
│   ├── data/                   # Pakistani seed data (PKR), formatters & WhatsApp/tel helpers
│   ├── db/                     # Drizzle schema, config, connection pool & repository
│   ├── hooks/                  # usePWAInstall, useOnlineStatus
│   ├── lib/                    # Firebase client & admin initialization
│   ├── middleware/             # Express Bearer JWT auth middleware
│   ├── screens/                # All 8 application screens
│   ├── App.tsx                 # RBAC router
│   ├── index.css               # Tailwind v4 design tokens & PDF print styles
│   └── types.ts                # Shared TypeScript interfaces
├── schema.sql                  # Supabase / PostgreSQL schema + Pakistani seed data
├── server.ts                   # Express API + Vite dev / production static server
├── vite.config.ts              # Vite + Tailwind v4 + VitePWA configuration
└── .env.example                # Environment variable template
```

---

## Quick Start (Local Development)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your PostgreSQL credentials (optional if you only want to test demo mode with `localStorage`):

```bash
cp .env.example .env
```

### 3. Run Database Schema (Optional)

- **Supabase**: Copy and execute [`schema.sql`](./schema.sql) inside the **Supabase SQL Editor**. It creates all tables (`users`, `classes`, `routes`, `students`, `fee_payments`, `staff`, `salary_payments`, `attendance`, `notices`, `school_settings`) and inserts realistic Pakistani sample data (`Rs.`).
- **Drizzle / PostgreSQL**:
  ```bash
  npx drizzle-kit push --config=src/db/drizzle.config.ts --force
  ```

### 4. Start the App

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite development server on port `3000` |
| `npm run build` | Builds the production frontend bundle & PWA service worker into `dist/` |
| `npm run start` | Runs the production Express server (`tsx server.ts`) |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist/` and `server.js`) |

---

## License

Built for educational and institutional management use. Licensed under the Apache 2.0 License — feel free to customize for your school.
