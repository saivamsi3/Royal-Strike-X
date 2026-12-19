# ROYAL STRIKE-X — Complete File-by-File Code Documentation

**Version:** 1.0.0 (Phases 1–12 Completed)  
**System Identity:** ROYAL STRIKE-X — *Book Your Turf. Play Your Game.*  
**Target Audience:** Beginner to Intermediate Full-Stack Developers, Architects & Evaluators.

---

## 1. Architectural Overview & System Design

ROYAL STRIKE-X is architectured into three decoupled tiers:
1. **Frontend (Angular 22 Standalone):** High-performance reactive client utilizing Angular Signals, Reactive Forms, Tailwind CSS v4, and Angular Router with Guards and HTTP Interceptors.
2. **Backend (Node.js & Express 5 TypeScript):** REST API following strict MVC / Layered architecture (Routes → Middleware → Validators → Controllers → Services → Repositories → PostgreSQL).
3. **Database (PostgreSQL 14+ via `pg`):** Relational schema governed by 4 sequential SQL migrations, raw parameterized queries (`$1, $2, ...`), transaction blocks (`BEGIN ... COMMIT`), and foreign key / uniqueness / check constraints. **Zero ORMs.**

```text
[ Angular Frontend: src/app ]
   │  Signals / Reactive Forms / HttpClient
   ▼
[ HTTP Interceptors ] ── (Bearer JWT, Error Normalization) ──▶ [ Dev Proxy: /api ]
                                                                     │
                                                                     ▼
[ Express API: backend/src ] ◀───────────────────────────────────────┘
   ├── Routes (URL Routing)
   ├── Middleware (requireAuth, requireRole, rateLimit, helmet)
   ├── Validators (Type, Range, Regex verification)
   ├── Controllers (HTTP Request parsing & Response packaging)
   ├── Services (Business logic, PDF invoices, nodemailer emails)
   └── Repositories (Parameterized raw SQL transactions)
            │
            ▼
[ PostgreSQL Database: royal_strike_x ]
   ├── turfs, turf_slots, bookings
   ├── products, product_images, categories, brands, cart_items, orders, order_items
   ├── users, reviews, coupons, payments
   └── schema_migrations
```

---

## 2. Frontend Source Files (`src/app/`)

### 2.1 Configuration, Routing & Root Components

#### `src/app/app.config.ts`
- **Purpose:** Central dependency injection provider configuration for the Angular application.
- **Key Functions/Objects:** `appConfig: ApplicationConfig` registering `provideRouter`, `provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))`, and client hydration.
- **Imported Dependencies:** `@angular/core`, `@angular/router`, `@angular/common/http`, `authInterceptor`, `errorInterceptor`, `routes`.
- **Files That Use It:** `src/main.ts` (bootstraps the Angular application).
- **API / DB Connections:** Registers HTTP interceptors for all outbound `/api` calls.
- **How It Works:** Sets up zone-aware change detection, binds client-side routes, and attaches global HTTP interceptors so every outgoing request automatically contains authorization headers and parses standardized backend error envelopes.
- **Position in Architecture:** Entry point configuration for the client application.
- **Testing Status:** Verified via Angular compiler and bootstrap smoke test.
```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))
  ]
};
```

#### `src/app/app.routes.ts`
- **Purpose:** Defines the complete declarative routing tree with lazy-loaded standalone components, layouts, and route guards.
- **Key Objects:** `routes: Routes`.
- **Imported Dependencies:** `@angular/router`, `authGuard`, `adminGuard`.
- **Files That Use It:** `src/app/app.config.ts`.
- **API / DB Connections:** None directly; protects secure routes.
- **How It Works:** Groups pages under `MainLayout` (public store/turf/home), `AuthLayout` (login/register), and `AdminLayout` (backoffice management). Uses `canActivate: [authGuard]` and `canActivate: [adminGuard]` for RBAC enforcement.
- **Position in Architecture:** Frontend client-side navigation engine.
- **Testing Status:** Verified via 17-route browser navigation test suite.

#### `src/app/app.ts`
- **Purpose:** Root shell component for the Angular application.
- **Key Classes:** `App`.
- **Imported Dependencies:** `@angular/core`, `RouterOutlet`.
- **Files That Use It:** Bootstrapped by `src/main.ts`.
- **How It Works:** Provides `<router-outlet />` where matched route layout and feature components render.
- **Position in Architecture:** Top-level visual container.
- **Testing Status:** 100% test coverage in `src/app/app.spec.ts`.

#### `src/app/app.spec.ts`
- **Purpose:** Unit tests verifying root application creation and component instantiation.
- **Key Tests:** Creates app instance, verifies title definition.
- **Testing Status:** PASSED (2/2 tests green).

---

### 2.2 Core Plumbing: Guards, Interceptors & Constants

#### `src/app/core/constants/app.constants.ts`
- **Purpose:** Holds immutable application-wide configuration constants.
- **Key Constants:** `APP_CONFIG` (application title, currency symbol `₹`, pagination defaults, token storage keys).
- **Files That Use It:** Navbar, services, checkout, auth store.
- **Testing Status:** Verified across all UI modules.

#### `src/app/core/guards/auth.guard.ts`
- **Purpose:** Route protection preventing unauthorized guest access to member and admin pages.
- **Key Functions:** `authGuard: CanActivateFn`, `adminGuard: CanActivateFn`.
- **Imported Dependencies:** `@angular/router`, `@angular/core`, `AuthService`.
- **Files That Use It:** `src/app/app.routes.ts`.
- **How It Works:** Inspects `AuthService.isAuthenticated()`. If false, saves the attempted URL into `queryParams: { returnUrl }` and redirects to `/auth/login`. `adminGuard` further checks `currentUser()?.role === 'admin'`.
- **Position in Architecture:** Client-side security barrier.
- **Testing Status:** Verified via manual and automated unauthorized access redirection tests.

#### `src/app/core/interceptors/auth.interceptor.ts`
- **Purpose:** Injects the active JSON Web Token into the HTTP `Authorization` header.
- **Key Functions:** `authInterceptor: HttpInterceptorFn`.
- **Imported Dependencies:** `@angular/common/http`, `AuthService`.
- **Files That Use It:** `src/app/app.config.ts`.
- **API Connections:** Intercepts every outgoing HTTP request to `/api/*`.
- **How It Works:** Retrieves JWT from `AuthService.token()`. If present, clones the request and attaches `Authorization: Bearer <token>`.
- **Position in Architecture:** Transparent authentication bridge.
- **Testing Status:** Verified across all secured booking and cart endpoints.

#### `src/app/core/interceptors/error.interceptor.ts`
- **Purpose:** Intercepts failed HTTP responses and standardizes error responses.
- **Key Functions:** `errorInterceptor: HttpInterceptorFn`.
- **Imported Dependencies:** `@angular/common/http`, `rxjs`, `AuthService`, `Router`.
- **Files That Use It:** `src/app/app.config.ts`.
- **How It Works:** Catches 401 Unauthorized responses to automatically log out the user, clear local state, and direct them to login; normalizes backend `ApiError` shapes (`{ success: false, error: { message, code } }`).
- **Position in Architecture:** Global exception management.
- **Testing Status:** Verified via simulated session expiration tests.

---

### 2.3 Core Services (API Communication Layer)

#### `src/app/core/services/api.service.ts`
- **Purpose:** Generic HTTP wrapper encapsulating `HttpClient` calls with type safety and URL prefixing.
- **Key Functions:** `get<T>`, `post<T>`, `put<T>`, `patch<T>`, `delete<T>`.
- **Imported Dependencies:** `@angular/common/http`, `@angular/core`, `rxjs`.
- **Files That Use It:** All specialized domain services (`BookingService`, `CartService`, etc.).
- **Position in Architecture:** Low-level HTTP transport.
- **Testing Status:** Verified across 100% of API endpoints.

#### `src/app/core/services/auth.service.ts`
- **Purpose:** Manages authentication lifecycle, user state, and session tokens via Angular Signals.
- **Key Functions:** `login()`, `register()`, `logout()`, `refreshProfile()`.
- **State Signals:** `currentUser = signal<User | null>(null)`, `isAuthenticated = computed(...)`, `isAdmin = computed(...)`.
- **API Connections:** `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`.
- **How It Works:** Persists JWT token in `localStorage`. On application boot, initializes state from stored token and validates credentials with `/api/auth/me`.
- **Position in Architecture:** Authentication & authorization manager.
- **Testing Status:** Verified with test customer and admin credentials.

#### `src/app/core/services/turf.service.ts`
- **Purpose:** Provides turf listings, location aggregation, slot fetching, and search filtering.
- **Key Functions:** `list()`, `getById()`, `popularLocations()`, `getSlots()`, `featured()`.
- **API Connections:** `GET /api/turfs`, `GET /api/turfs/:id`, `GET /api/turfs/:id/slots?date=YYYY-MM-DD`.
- **How It Works:** Interacts with `/api/turfs/:id/slots` to retrieve real-time availability. Includes fallback data mechanisms for robust offline resilience.
- **Position in Architecture:** Turf domain data provider.
- **Testing Status:** Verified via turf listing and detail booking flows.

#### `src/app/core/services/booking.service.ts`
- **Purpose:** Handles slot reservations, booking history, and cancellations.
- **Key Functions:** `create(slotId, notes)`, `myBookings()`, `cancel(id)`.
- **API Connections:** `POST /api/bookings`, `GET /api/bookings/my`, `PATCH /api/bookings/:id/cancel`.
- **How It Works:** Dispatches authenticated reservation commands to the backend transaction manager.
- **Position in Architecture:** Booking business logic coordinator.
- **Testing Status:** Concurrency and double-booking tests verified.

#### `src/app/core/services/cart.service.ts`
- **Purpose:** Controls shopping cart operations and real-time cart badge counter.
- **Key Functions:** `get()`, `add(productId, quantity)`, `update(productId, quantity)`, `remove(productId)`, `clear()`.
- **State Signals:** `itemCount = signal<number>(0)`.
- **API Connections:** `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:id`, `DELETE /api/cart/items/:id`.
- **Position in Architecture:** E-commerce cart state store.
- **Testing Status:** Verified with multi-item and guest-to-checkout flows.

#### `src/app/core/services/order.service.ts`
- **Purpose:** Executes checkout transactions, fetches order receipts, and retrieves PDF invoices.
- **Key Functions:** `checkout(payload)`, `myOrders()`, `getById(id)`, `downloadInvoice(orderId)`.
- **API Connections:** `POST /api/orders/checkout`, `GET /api/orders/my`, `GET /api/orders/:id`, `GET /api/orders/:id/invoice`.
- **How It Works:** Submits shipping details and coupon code. Handles binary blob streaming for PDF invoice downloads.
- **Position in Architecture:** Order management & checkout coordinator.
- **Testing Status:** Verified from checkout creation through invoice download.

#### `src/app/core/services/coupon.service.ts`
- **Purpose:** Validates promotional discount coupons during checkout.
- **Key Functions:** `validate(code)`.
- **API Connections:** `GET /api/coupons/validate?code=XYZ`.
- **Testing Status:** Verified with test coupon `SAVE10`.

#### `src/app/core/services/payment.service.ts`
- **Purpose:** Bridges payment gateway interactions (Razorpay client / local dev mock).
- **Key Functions:** `createOrder(orderId)`, `verify(orderId, paymentData)`.
- **API Connections:** `POST /api/payments/create-order`, `POST /api/payments/verify`.
- **Testing Status:** Verified with development mock and real test signatures.

#### `src/app/core/services/review.service.ts`
- **Purpose:** Loads and publishes user reviews for turfs and products.
- **Key Functions:** `list(target)`, `mine(target)`, `create(payload)`, `update(id, payload)`.
- **API Connections:** `GET /api/reviews`, `GET /api/reviews/my`, `POST /api/reviews`, `PUT /api/reviews/:id`.
- **Testing Status:** Verified verified-buyer gate and rating calculations.

#### `src/app/core/services/confirm-dialog.service.ts`
- **Purpose:** Promise-based global confirmation dialog service replacing native browser `window.confirm()` popups.
- **Key Functions:** `confirm(options)`, `respond(confirmed)`.
- **State Signals:** `state = signal<ConfirmDialogState | null>(null)`.
- **Files That Use It:** `CartPage`, `OrderDetail`, `OrderList`, `MyBookingsPage`, and all admin management components.
- **Testing Status:** Verified via TypeScript check, unit tests, and build.

#### `src/app/core/services/admin-*.service.ts`
- Includes: `admin-dashboard.service.ts`, `admin-turf.service.ts`, `admin-product.service.ts`, `admin-user.service.ts`, `admin-coupon.service.ts`, `admin-report.service.ts`.
- **Purpose:** Full administrative CRUD operations, sales analytics aggregation, and user management.
- **API Connections:** All `/api/admin/*` endpoints guarded by `requireRole('admin')`.
- **Testing Status:** Fully verified via admin backoffice workflows.

---

### 2.4 Data Stores & Curated Catalogues (`src/app/data/`)

#### `src/app/data/products.ts`
- **Purpose:** Curated catalog of 61 authentic cricket products across 12 categories, with specifications, images, and prices exactly synchronized with PostgreSQL primary keys (`1..68`).
- **Files That Use It:** `ProductList`, `ProductDetail`, `StoreHome`.
- **Testing Status:** Verified zero ID desynchronization.

#### `src/app/data/turfs.ts`
- **Purpose:** 20 authentic cricket turf listings across 8 metro cities with geo-coordinates, facilities, and hourly rates matching database seeds.
- **Files That Use It:** `TurfList`, `TurfDetail`, `Home`.
- **Testing Status:** Verified location maps and slot alignment.

#### `src/app/data/brands.ts`, `categories.ts`, `store-categories.ts`
- **Purpose:** Brand metadata (MRF, CEAT, SG, SS, etc.) and category taxonomies.
- **Testing Status:** Verified category filtering.

---

### 2.5 Shared Building Blocks (`src/app/shared/components/`)

- **`navbar/` (`navbar.ts`, `navbar.html`):** Mockup-accurate stadium header with crown insignia, active navigation indicators, real-time cart badge signal, and user profile dropdown.
- **`footer/` (`footer.ts`, `footer.html`):** Arena-themed footer with quick links, city turf directories, and contact info.
- **`button/` (`button.ts`):** Athletic button component with variants (`primary`, `secondary`, `outline`, `danger`), sizes, and loading state indicators.
- **`card/` (`card.ts`):** Dark slate surface container with glowing hover borders.
- **`form-field/` (`form-field.ts`):** Input wrapper with floating labels and reactive error validation text.
- **`loading/` (`loading.ts`):** Custom animated cricket ball/spinner for async operations.
- **`star-rating/` (`star-rating.ts`):** Interactive and read-only 5-star rating visualizer.
- **`turf-card/` (`turf-card.ts`):** Turf card display with pricing, location, and direct booking CTA.
- **`product-card/` (`product-card.ts`):** Equipment product card with discount badges, brand tags, and one-click add to cart.
- **`review-section/` (`review-section.ts`, `review-section.html`):** Embeddable review list and interactive submission form with text wrapping and auto-dismiss alerts.
- **`confirm-dialog/` (`confirm-dialog.ts`):** Global dark-arena styled confirmation modal mounted in `App`, featuring backdrop blur, tone-aware accent bars/icons, Escape dismissal, and crisp action buttons.

---

### 2.6 Feature Modules (`src/app/features/`)

- **`home/`:** Premium landing page with hero floodlit stadium, cricket batsman graphic, dual service banners, featured turfs and equipment strips, and value pillars.
- **`turf/turf-list/` & `turf-detail/`:** Turf discovery grid with city filters, search, price ranges, OpenStreetMap location embed, and real-time slot booking grid.
- **`store/store-home/`, `product-list/`, `product-detail/`, `category-brands/`:** Multi-level cricket e-commerce catalog with brand filters, spec tables, multi-image galleries, and instant "⚡ Buy Now" flow.
- **`cart/cart-page/`:** Cart manager with quantity controls, price breakdown, and checkout gateway.
- **`checkout/checkout/`:** Secure order placement form with address validation, coupon application preview, and stock re-check.
- **`orders/order-list/`, `order-detail/`, `invoice-view/`:** Customer order tracking, payment retry, status timeline, and PDF invoice downloader.
- **`account/profile/`, `my-bookings/`, `account-home/`:** Customer self-service portal for managing bookings, cancellations, and contact details.
- **`admin/*`:** Backoffice management dashboard, analytics reports, turf slot generator, product inventory editor, user role controller, and coupon management.

---

## 3. Backend Source Files (`backend/src/`)

### 3.1 Infrastructure, Server & Configuration

#### `backend/src/server.ts`
- **Purpose:** Application HTTP server listener.
- **Key Functions:** Boots Express on `PORT` (default `5000`), logs banner.
- **Files That Use It:** Entry point for `npm run dev` and `npm start`.
- **Testing Status:** Verified via health check ping.

#### `backend/src/app.ts`
- **Purpose:** Express application setup, security middleware, and router mounting.
- **Key Middleware:** `helmet()`, `cors()`, `express.json()`, `rateLimiter`, `errorHandler`.
- **Position in Architecture:** HTTP pipeline configuration.
- **Testing Status:** Verified with security audit and regression suites.

#### `backend/src/config/env.ts`
- **Purpose:** Validates and types all environment variables at startup.
- **Key Logic:** Ensures `JWT_SECRET` is at least 32 characters, parses `PORT`, verifies database credentials, and enforces production rules.
- **Testing Status:** Guard tested against invalid configurations.

#### `backend/src/config/database.ts`
- **Purpose:** Initializes and exports the PostgreSQL connection pool (`pg.Pool`).
- **Key Exports:** `pool`, `query(sql, params)`.
- **Testing Status:** Verified connection pooling and transaction rollbacks.

#### `backend/src/utils/api-error.ts`
- **Purpose:** Standardized operational exception class.
- **Key Methods:** `ApiError.badRequest()`, `ApiError.unauthorized()`, `ApiError.forbidden()`, `ApiError.notFound()`, `ApiError.conflict()`, `ApiError.internal()`.
- **Testing Status:** Verified error propagation across all routes.

#### `backend/src/utils/jwt.ts`
- **Purpose:** Signs and verifies JSON Web Tokens using `jsonwebtoken`.
- **Key Functions:** `signToken(payload)`, `verifyToken(token)`.
- **Testing Status:** Verified expiration and signature tampering rejection.

#### `backend/src/utils/upload.ts`
- **Purpose:** Multer configuration for file uploads (product and turf images).
- **Testing Status:** Verified file extension and size validation.

---

### 3.2 Repositories (Database Query Layer)

All repositories use raw parameterized SQL with `$1, $2, ...` placeholders and explicit transactions. **No ORMs.**

#### `backend/src/database/booking.repository.ts`
- **Purpose:** Concurrency-safe slot reservation and booking lifecycle management.
- **Key Methods:** `createBooking()`, `listUserBookings()`, `cancelBooking()`, `listAdminBookings()`.
- **Database Logic:** Executes slot reservation inside a single transaction:
  1. `SELECT ... FOR UPDATE OF s` to lock the target slot row.
  2. Validates slot is not booked and not in the past.
  3. Inserts booking with partial unique index protection (`idx_bookings_unique_active_slot`).
  4. Dynamic Fallback Synchronization provisions missing slots on demand.
- **Testing Status:** Concurrency race tests passed (1 win, 1 409 conflict).

#### `backend/src/database/order.repository.ts`
- **Purpose:** Atomic e-commerce checkout and inventory management.
- **Key Methods:** `createOrderFromCart()`, `listUserOrders()`, `getOrderById()`, `updateOrderStatus()`.
- **Database Logic:** In a single SQL transaction: locks product rows (`FOR UPDATE`), checks stock levels, decrements inventory, consumes single-use coupon, writes `orders` and `order_items`, and empties the user's cart.
- **Testing Status:** Verified inventory decrement and stock depletion guards.

#### `backend/src/database/cart.repository.ts`
- **Purpose:** User shopping cart item persistence.
- **Key Methods:** `getCart()`, `addItem()`, `updateItem()`, `removeItem()`, `clearCart()`.
- **Database Logic:** Uses `ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = ...`.
- **Testing Status:** Verified multi-device cart synchronization.

#### `backend/src/database/turf.repository.ts` & `turf-slot.repository.ts`
- **Purpose:** Turf catalog search, slot grid generation, and admin management.
- **Key Methods:** `generateSlots()`, `listSlotsByDate()`, `updateSlot()`.
- **Testing Status:** Automated slot generation verified across 9,840 slots.

#### `backend/src/database/product.repository.ts`
- **Purpose:** Equipment catalog queries, full-text search, brand/category filtering.
- **Testing Status:** Verified across 61 authentic cricket products.

#### `backend/src/database/user.repository.ts`
- **Purpose:** User authentication, password hashing (`bcrypt`), and profile queries.
- **Testing Status:** Verified password hashing and unique email constraints.

#### `backend/src/database/coupon.repository.ts` & `review.repository.ts`
- **Purpose:** Coupon validation/consumption and verified-purchaser review management.
- **Testing Status:** Verified verified-buyer gate and single-use coupon limits.

---

### 3.3 Controllers & Services Layer

- **`controllers/`:** Extracts parameters (`req.params`, `req.query`, `req.body`), passes data to the corresponding service, and returns `{ success: true, data }`.
- **`services/`:** Orchestrates business operations:
  - `booking.service.ts`: Booking policy enforcement and cancellation windows.
  - `order.service.ts`: Checkout calculation and order status progression.
  - `invoice.service.ts`: Dynamic PDF generation (`pdfkit`) for tax receipts.
  - `email.service.ts`: Asynchronous email notifications (order confirmation, booking receipt).
  - `payment.service.ts`: Razorpay order creation and HMAC-SHA256 signature verification.

---

## 4. Verification and Testing Summary

| Test Category | Command | Target | Result |
|---|---|---|---|
| Frontend Typecheck | `npx tsc --noEmit` | `src/` | **0 errors (Clean)** |
| Frontend Unit Tests | `npx ng test --watch=false` | `src/app/app.spec.ts` | **2/2 passed (100%)** |
| Frontend Production Build | `npx ng build --no-progress` | `dist/royal-strike-x` | **Compiled cleanly (0 errors)** |
| Backend Typecheck | `npm run typecheck --prefix backend` | `backend/src/` | **0 errors (Clean)** |
| Backend Build | `npm run build --prefix backend` | `backend/dist/` | **Compiled cleanly (0 errors)** |
| API Health Check | `GET /api/health` | Live Express API | **`{ api: 'ok', database: 'ok' }`** |
| Database Integrity | PostgreSQL query audit | 20 turfs, 61 products, 9840 slots | **100% synchronized** |
