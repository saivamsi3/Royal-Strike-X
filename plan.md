# ROYAL STRIKE-X — Product & Development Plan

**Tagline:** Book Your Turf. Play Your Game.

## 1. Product goal

Build a portfolio-quality full-stack platform combining:

1. Cricket turf discovery, availability and time-slot booking.
2. Cricket sports equipment e-commerce.

Customers can register, browse turfs and equipment, book slots, purchase products, manage orders and view their history. Administrators can manage turfs, slots, bookings, products, customers, orders, inventory and reports.

## 2. Roles

- **Guest:** browse public pages and products/turfs; authentication required for protected actions.
- **Customer:** manage profile, bookings, cart, checkout, orders and reviews.
- **Administrator:** access protected management dashboards and operational tools.

Enforce roles on the backend as well as in Angular route navigation.

## 3. Delivery phases

Complete phases in order. Only work on one phase at a time.

### Phase 1 — Project Setup and Environment
- [ ] Inspect Node.js, npm, Angular CLI, PostgreSQL, Git and current workspace.
- [ ] Create the root project structure.
- [ ] Create Angular frontend using Angular CLI.
- [ ] Initialize Node/Express TypeScript backend.
- [ ] Install required frontend and backend dependencies.
- [ ] Configure Tailwind CSS using the instructions for the installed Angular version.
- [ ] Add environment configuration and `.env.example`.
- [ ] Configure Git and `.gitignore`.
- [ ] Create README and project documentation.
- [ ] Run Angular and Express.
- [ ] Test PostgreSQL connectivity if configured.

### Phase 2 — Angular Frontend Architecture and UI Foundation
- [ ] Create core services, guards, interceptors and constants.
- [ ] Create shared components, models, pipes and directives as needed.
- [ ] Create main, authentication and admin layouts.
- [ ] Configure feature areas and lazy routes where appropriate.
- [ ] Build reusable navbar, footer, sidebar, loading, button, card and form components.
- [ ] Implement responsive Tailwind design tokens and a 404 page.

### Phase 3 — PostgreSQL Database and Backend Foundation
- [ ] Create PostgreSQL database and connection pool.
- [ ] Design users, turfs, turf_images, turf_slots, bookings, categories, products, product_images, cart_items, orders, order_items and reviews tables.
- [ ] Add primary keys, foreign keys, constraints and useful indexes.
- [ ] Add migrations and development seeds.
- [ ] Organize Express config, routes, controllers, middleware, services, validators and utilities.
- [ ] Add centralized error handling and health endpoint.
- [ ] Test database connection and migration flow.

### Phase 4 — Authentication and Authorization
- [ ] Build register and login pages with Reactive Forms.
- [ ] Implement registration and login APIs.
- [ ] Hash passwords with bcrypt.
- [ ] Issue and verify JWTs securely.
- [ ] Add authentication and role middleware.
- [ ] Add Angular auth service, route guards and HTTP interceptor.
- [ ] Support customer/admin authorization and logout.
- [ ] Protect admin routes and test APIs with Postman or equivalent.

### Phase 5 — Home Page and Turf Management
- [ ] Build landing page, hero, turf search, featured turfs, popular locations, service information, CTA and footer.
- [ ] Build turf listing and detail pages with images, location, pricing and facilities.
- [ ] Add search and filters.
- [ ] Implement turf APIs and admin turf CRUD.
- [ ] Add validated turf image upload.

### Phase 6 — Turf Slots and Availability Management
- [ ] Build slot selection interface and date picker.
- [ ] Let admins configure operating hours, slot duration and pricing.
- [ ] Display available and unavailable slots.
- [ ] Implement availability and slot-management APIs.
- [ ] Prevent overlapping or duplicate reservations.
- [ ] Handle simultaneous booking requests safely and test concurrency.

### Phase 7 — Complete Turf Booking System
- [ ] Build booking flow for turf, date, slot and duration.
- [ ] Calculate and display booking summary.
- [ ] Create booking API and database persistence.
- [ ] Generate unique booking reference.
- [ ] Add booking history, upcoming bookings and cancellation rules.
- [ ] Update availability after booking/cancellation.
- [ ] Handle failed requests and test end-to-end.

### Phase 8 — Cricket Sports Equipment Store
- [ ] Build store home, product listing, categories and product detail pages.
- [ ] Support bats, balls, pads, gloves, helmets, kits, shoes and accessories.
- [ ] Add search, filters, product images, descriptions and stock display.
- [ ] Implement product APIs, admin CRUD, image upload and stock management.

### Phase 9 — Shopping Cart, Checkout and Orders
- [ ] Implement cart add/remove/update quantity.
- [ ] Calculate subtotal and total on the backend.
- [ ] Validate stock during checkout.
- [ ] Build checkout and delivery information flow.
- [ ] Create order and order-item APIs/tables.
- [ ] Update inventory safely.
- [ ] Build order confirmation, history, detail and status views.
- [ ] Add admin order management and tests.

### Phase 10 — Customer Dashboard and Admin Dashboard
- [ ] Build customer profile, upcoming/previous/cancelled bookings and order history.
- [ ] Add profile and password management.
- [ ] Build admin metrics for customers, turfs, bookings, products, orders and revenue.
- [ ] Show recent bookings and orders.
- [ ] Add customer, booking, turf, product and order management.
- [ ] Add reports and analytics.

### Phase 11 — Advanced Features and Integrations
- [ ] Integrate Razorpay with backend payment verification and payment status tracking.
- [ ] Add email notifications and booking/order confirmation emails.
- [ ] Add customer reviews, turf ratings and product ratings.
- [ ] Add discount coupons and promotional offers.
- [ ] Generate invoices.
- [ ] Integrate maps and location services.
- [ ] Add sales analytics and revenue reports.

> **Decision (user, 2026-11-15):** Socket.IO and any socket/real-time layer are
> **not** to be used anywhere in this project. Live slot availability is served
> by regular REST polling of the availability API, and notifications are
> handled by email. Do not add WebSocket/socket libraries in any phase.

### Phase 12 — Testing, Security and Deployment
- [ ] Test Angular pages, backend APIs and database queries.
- [ ] Test registration, login, authorization and all booking/store/admin flows.
- [ ] Test double-booking prevention, cancellation, checkout and inventory updates.
- [ ] Validate all incoming data and use parameterized SQL.
- [ ] Secure passwords, private routes, environment variables and uploads.
- [ ] Configure Helmet, CORS and rate limiting.
- [ ] Ensure safe error responses.
- [ ] Prepare production frontend and backend builds.
- [ ] Configure production environment and PostgreSQL.
- [ ] Deploy frontend and backend; configure production CORS.
- [ ] Test live APIs and complete application.
- [ ] Update README with deployment details.

## 4. Definition of done

A task is complete only when:
- Its implementation is present and connected to the correct layer.
- Relevant validation and error states exist.
- Relevant tests or manual verification have passed.
- Documentation and checklist reflect the actual result.

A phase is complete only when all phase tasks are either verified complete or explicitly reported as blocked with the user's agreement.

## 5. Session workflow

1. Read `AGENTS.md`, this plan, `architecture.md`, `design.md` and the current checklist.
2. Confirm the current phase and inspect the existing code.
3. Implement only tasks in that phase.
4. Test and fix issues.
5. Update the checklist, roadmap, API docs and README where relevant.
6. Give the phase report and wait for user confirmation.
