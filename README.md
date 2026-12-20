<div align="center">

# 🏏 ROYAL STRIKE-X 🏏

### **Book Your Turf. Play Your Game.**

*The premier full-stack cricket turf booking platform and authentic cricket sports equipment e-commerce store.*

<br/>

| 🏟️ 20 Authentic Turfs | ⚡ 9,840+ Active Slots | 🛍️ 43+ Pro Gear | 🏏 10 World Brands | 🧾 Instant PDF Invoices |
|:---:|:---:|:---:|:---:|:---:|

<br/>

[![Angular](https://img.shields.io/badge/Angular-v22-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-v24-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.1-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Status](https://img.shields.io/badge/Status-Production_Ready-success?style=for-the-badge)](https://github.com/)

[Key Features](#-key-features) •
[Tech Stack](#-tech-stack) •
[Architecture](#-architecture) •
[Quick Start](#-quick-start) •
[API Reference](#-api-reference) •
[Demo Accounts](#-demo-accounts) •
[Documentation](#-documentation)

---

</div>

## 🌟 Executive Overview

**ROYAL STRIKE-X** is an end-to-end sports technology platform specifically engineered for Indian cricket enthusiasts, turf owners, and competitive players. It combines two core verticals:

1. **🏟️ Turf Arena Booking System**: Discover, inspect, and book verified floodlit cricket turfs across major Indian sporting cities (Bengaluru, Hyderabad, Mumbai, Chennai, Delhi NCR, Pune, Kolkata, Ahmedabad) with real-time slot scheduling and race-condition-safe reservations.
2. **🛍️ Pro Cricket Equipment Store**: A 3-level hierarchical catalog featuring 43+ genuine products across 12 certified categories and 10 world-class cricket brands (MRF, SG, SS, Kookaburra, Gray-Nicolls, Shrey, Masuri, Moonwalkr, DSC, CEAT), with persistent shopping cart, instant *⚡ Buy Now* checkout, discount vouchers, and automated PDF invoice generation.

---

## ⚡ Key Features

### 🏟️ Cricket Turf Booking
- **20 Authentic Venues**: Real locations, pitch types (monofilament synthetic grass, clay-mat hybrid), real-time pricing, facility badges, and embedded OpenStreetMap coordinates.
- **Smart Slot Engine**: Dynamic slot generation from opening to closing hours (`06:00` to `22:00`). Real-time availability tracking (`Available`, `Booked`, `Already started`, `Unavailable`).
- **Concurrency-Safe Locking**: `SELECT ... FOR UPDATE` row locks combined with unique partial database indexes ensure zero double-booking even under concurrent traffic spikes.
- **Reference Tracking**: Instant booking reference generation (`RSX-YYMMDD-XXXX`), cancel-with-restock rules, and player booking history.

### 🛍️ Pro Equipment E-Commerce
- **3-Level Navigation**:
  - **Level 1**: 12 certified cricket equipment categories.
  - **Level 2**: Brand filtering with customized banners per category.
  - **Level 3**: Product listings with multi-attribute filtering (brand, price, stock, search) and sorting.
- **Seamless Cart & ⚡ Buy Now**: Smart guest-to-auth cart preservation, real-time stock verification, quantity steppers, and single-click checkout.
- **Automated PDF Invoices**: Server-side vector-drawn PDF invoices generated on-the-fly (`pdfkit`) with QR-style authentication and official tax breakdown.
- **Discount Engine**: Admin coupon management (percentage or fixed discount with minimum order caps and usage limits) with live checkout validation.
- **Verified Reviews**: Star ratings with verified purchase/booking enforcement.

### 🛡️ Enterprise Administration
- **Aggregated Analytics Dashboard**: Total revenue, confirmed booking trends, low-stock inventory alerts, top turfs, and 6-month financial bar charts.
- **Turf & Slot Management**: Create/edit turfs, upload up to 5 MB photos, configure operating windows, and batch generate up to 14 days of slots.
- **Customer & Order Management**: Order status progression (`Pending` ➔ `Confirmed` ➔ `Shipped` ➔ `Delivered`), order cancellation with automatic stock replenishment, and customer account moderation.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Port 4200)"]
        UI["Angular 22 SPA\n(Tailwind CSS v4 + Signals + Guards)"]
    end

    subgraph Gateway ["Reverse Proxy / Gateway"]
        Proxy["Angular CLI / Nginx / Netlify Proxy\n(/api/* & /uploads/*)"]
    end

    subgraph Backend ["Backend Layer (Port 5000)"]
        API["Express 5 REST API (TypeScript)"]
        Auth["JWT + bcrypt Authentication"]
        PDF["PDFKit Invoice Engine"]
        Validator["Input & Schema Validators"]
    end

    subgraph Database ["Data Layer (Port 5432)"]
        PG[("PostgreSQL 18\n(pg driver, Raw Parameterized SQL)")]
    end

    UI -->|HTTP Requests| Proxy
    Proxy -->|API Routing| API
    API --> Auth
    API --> Validator
    API --> PDF
    API -->|Connection Pool| PG
```

---

## 💻 Tech Stack

| Layer | Technology | Key Capabilities & Responsibility |
|:---|:---|:---|
| **Frontend** | **Angular 22** | Standalone components, Signals, Reactive Forms, Guards, Interceptors |
| **Styling** | **Tailwind CSS v4** | Dark-themed luxury sports aesthetic (`#171717`, `#06110C`, `#A31C18`) |
| **Backend** | **Node.js & Express 5** | RESTful routing, centralized error handler, rate-limiting, CORS, Helmet |
| **Database** | **PostgreSQL 18** | Parameterized raw SQL via `pg` (no ORM), relational constraints, transactions |
| **Security** | **JWT & bcrypt** | Stateless authentication, role-based authorization (`customer`, `admin`) |
| **Documents** | **PDFKit** | Dynamic high-resolution PDF invoice generation with downloadable blobs |
| **Build & Tooling** | **tsx & Vite/esbuild** | Fast TypeScript execution, instant watch reload, and modern chunk bundling |

---

## 📂 Repository Structure

```text
ROYAL-STRIKE-X/
├── frontend/                             # Angular 22 Frontend Application
│   ├── src/                              # Angular source (app, pages, services, models)
│   ├── app/
│   │   ├── core/                         # Singletons: ApiService, AuthService, CartService, Guards
│   │   ├── data/                         # Verified datasets: 20 Turfs, 43 Products, 12 Categories, 10 Brands
│   │   ├── features/                     # Feature modules
│   │   │   ├── account/                  # Customer dashboard, profile settings, my bookings
│   │   │   ├── admin/                    # Admin dashboard, turfs, slots, products, orders, coupons, reports
│   │   │   ├── auth/                     # Login and registration forms
│   │   │   ├── cart/                     # Cart page with line steppers and order summary
│   │   │   ├── checkout/                 # Shipping coordinates, voucher preview, order placement
│   │   │   ├── home/                     # Hero stadium banner, quick search, featured strips
│   │   │   ├── orders/                   # Order history, order tracking, PDF invoice viewer
│   │   │   ├── store/                    # 3-level catalog: StoreHome, CategoryBrands, ProductList, ProductDetail
│   │   │   └── turf/                     # Turf listing, filter drawer, turf detail with interactive slot picker
│   │   ├── layouts/                      # Main navigation layout and footer
│   │   └── shared/                       # Reusable UI cards, buttons, star ratings, review sections, loaders
├── backend/                              # Express.js REST API (TypeScript)
│   ├── src/
│   │   ├── config/                       # Environment variables, database pool connection
│   │   ├── controllers/                  # Route handlers (turf, slot, product, cart, order, review, report)
│   │   ├── database/                     # Repositories with raw SQL transactions (FOR UPDATE locking)
│   │   ├── middleware/                   # Authentication, role verification, file upload, error handling
│   │   ├── routes/                       # Express route definitions (public, customer, admin)
│   │   ├── services/                     # Business logic and coordination
│   │   ├── utils/                        # JWT helpers, PDF invoice layout generator, logger
│   │   └── validators/                   # Payload sanitization and schema validators
│   ├── scripts/                          # Automated slot generation and seed utility scripts
│   └── package.json
├── database/                             # Database assets
│   ├── migrations/                       # Sequential SQL migrations (001 to 004)
│   └── seeds/                            # 001_dev_seed, 002_authentic_products, 003_authentic_turfs
├── public/                               # Static images, icons, and hero photography
├── docs/                                 # API documentation, todo checklist, roadmap, code guide
├── plan.md                               # 12-phase development specification
├── architecture.md                       # Approved system boundaries and architectural rules
├── design.md                             # Brand typography, palette tokens, and UI patterns
└── proxy.conf.json                       # Local reverse proxy (/api & /uploads -> localhost:5000)
```

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: v20.x or v24.x LTS ([Download](https://nodejs.org/))
- **npm**: v10+ (included with Node.js)
- **PostgreSQL**: v16, v17, or v18 ([Download](https://www.postgresql.org/download/))
- **Git**: Installed and configured

---

### 2. Database Initialization (Windows PowerShell)

Ensure your PostgreSQL service is running, then create the database:

```powershell
# Set password for this terminal session
$env:PGPASSWORD = "your_postgres_password"

# Create the database (adjust path to psql if necessary)
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -c "CREATE DATABASE royal_strike_x;"
```

---

### 3. Backend Setup & Database Migration

```powershell
# Navigate into the backend directory
cd backend

# Install dependencies
npm install

# Setup environment configuration
Copy-Item .env.example .env

# Edit .env with your PostgreSQL credentials (DB_USER, DB_PASSWORD, DB_NAME=royal_strike_x)
# Run SQL migrations and seed data
npm run migrate
npm run seed

# Pre-generate 30 days of venue booking slots for all 20 turfs
node scripts/generate-slots.js

# Start backend server in watch mode
npm run dev
```

> **Health Check**: Open [http://localhost:5000/api/health](http://localhost:5000/api/health) in your browser. You should receive:
> `{"success": true, "data": {"api": "ok", "database": "ok"}, "message": "ROYAL STRIKE-X API is healthy"}`

---

### 4. Frontend Setup

Open a new terminal window and go to the frontend folder:

```powershell
# From the repository root
cd frontend

# Install frontend dependencies
npm install

# Start the Angular development server
npm start
```

Open your browser and navigate to **[http://localhost:4200](http://localhost:4200)**.

---

## 🔑 Demo Accounts

Use these pre-seeded accounts to explore customer and administrative workflows:

| Role | Email Address | Password | Permissions & Capabilities |
|:---|:---|:---|:---|
| **Administrator** | `admin@royalstrihex.dev` | `Admin@123` | Full access to `/admin`: Dashboard, Turfs, Slots, Products, Orders, Coupons, Sales Reports, Customer moderation |
| **Customer** | `customer@royalstrihex.dev` | `Customer@123` | Full customer access: Turf slot booking, Equipment store, Cart, Checkout, Order tracking, Reviews |

---

## 📡 API Reference Overview

The backend provides a strictly versioned REST API. All responses adhere to the standard envelope: `{ "success": boolean, "data": ..., "message": string }`.

### Public Endpoints
- `GET /api/health` — System status & database connectivity probe.
- `GET /api/turfs` — Filterable & paginated turf listings (city, price, search).
- `GET /api/turfs/:id` — Detailed turf info, coordinates, facilities, image gallery.
- `GET /api/turfs/:id/slots?date=YYYY-MM-DD` — Real-time slot availability grid.
- `GET /api/products` — Filterable equipment catalog (search, category, brand, stock, price).
- `GET /api/products/categories` — Product categories with live item counts.
- `GET /api/products/:slug` — Product specs, images, stock status, reviews.
- `POST /api/auth/register` — Create a new customer account.
- `POST /api/auth/login` — Authenticate and receive a signed JWT bearer token.

### Customer Endpoints *(Requires `Authorization: Bearer <token>`)*
- `GET /api/auth/me` / `PATCH /api/auth/me` — Read/update user profile.
- `POST /api/bookings` — Atomically book a locked turf slot.
- `GET /api/bookings` — View active upcoming or past booking history.
- `POST /api/bookings/:id/cancel` — Cancel a booking and release the slot.
- `GET /api/cart` — View cart lines, server-computed subtotal, and stock alerts.
- `POST /api/cart` — Add a product to the cart with race-safe stock validation.
- `PATCH /api/cart/:itemId` / `DELETE /api/cart/:itemId` — Modify item quantity or remove line.
- `POST /api/orders/checkout` — Place an order inside a transaction (locks products, decrements stock, consumes coupons).
- `GET /api/orders` / `GET /api/orders/:id` — Order history and status timeline.
- `GET /api/orders/:id/invoice` — Download official authenticated PDF tax invoice.
- `POST /api/coupons/validate` — Validate a promotional voucher code.
- `POST /api/reviews` — Post a verified review for a turf or product.

### Administrative Endpoints *(Requires `Authorization: Bearer <admin-token>`)*
- `GET /api/admin/dashboard` — Live SQL-aggregated metrics, revenue graphs, top turfs.
- `POST /api/admin/turfs` / `PUT /api/admin/turfs/:id` — Turf CRUD & image upload.
- `POST /api/admin/turfs/:id/slots/generate` — Batch slot generation for dates.
- `POST /api/admin/products` / `PUT /api/admin/products/:id` — Product inventory management.
- `GET /api/admin/orders` / `PATCH /api/admin/orders/:id/status` — Order fulfillment pipeline.
- `GET /api/admin/coupons` / `POST /api/admin/coupons` — Coupon voucher management.
- `GET /api/admin/reports` — Comprehensive sales breakdown, discount audit, and revenue trends.

*For complete request/response schemas, review [`docs/api-documentation.md`](./docs/api-documentation.md).*

---

## ⚙️ Environment Variables

Create and configure `backend/.env` based on `backend/.env.example`:

```ini
# Application Environment
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:4200

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=royal_strike_x
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_SSL=false

# Authentication
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
JWT_EXPIRES_IN=1d

# Razorpay Payment Gateway (Optional in Dev Mode)
RAZORPAY_KEY_ID=rzp_test_placeholder
RAZORPAY_KEY_SECRET=rzp_secret_placeholder
RAZORPAY_CURRENCY=INR

# SMTP Mail Server (Leave empty to log emails to the backend terminal)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
MAIL_FROM="ROYAL STRIKE-X <no-reply@royalstrihex.dev>"
```

---

## 🧪 Testing & Verification

To verify that all components compile, build, and pass checks:

```powershell
# 1. Type-check backend
npm run typecheck --prefix backend

# 2. Build production backend
npm run build --prefix backend

# 3. Build production Angular application
npx ng build --no-progress
```

---

## 📖 Supporting Documentation

- 🗺️ [**Codebase Guide**](docs/code-guide.md) — Comprehensive architectural walkthrough for developers.
- 📋 [**Todo Checklist**](docs/todo-checklist.md) — Progress milestones across all 12 development phases.
- 📐 [**API Documentation**](docs/api-documentation.md) — Exhaustive REST API contract with status codes.
- 🎨 [**Design System**](design.md) — UI theme rules, typography, component styling, and color specifications.
- 🏛️ [**Architecture Plan**](architecture.md) — Approved application boundaries, transaction safety, and schema designs.

---

<div align="center">

**ROYAL STRIKE-X** &bull; Crafted with pride for cricket champions.

*Book Your Turf. Play Your Game.*

</div>
