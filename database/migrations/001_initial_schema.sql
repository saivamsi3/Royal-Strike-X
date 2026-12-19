-- ============================================================================
-- ROYAL STRIKE-X — 001_initial_schema.sql (Phase 3)
-- Initial schema: users, categories, turfs, turf_images, turf_slots, bookings,
-- products, product_images, cart_items, orders, order_items, reviews.
--
-- Conventions:
-- - BIGINT identity primary keys.
-- - TIMESTAMPTZ timestamps, defaulting to now().
-- - Money as NUMERIC(10,2) with CHECK constraints; prices are validated again
--   on the server — never trust client values.
-- - `updated_at` columns are maintained by the service layer on updates.
-- ============================================================================

-- ============ users ============
CREATE TABLE users (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone         VARCHAR(20),
  role          VARCHAR(20) NOT NULL DEFAULT 'customer',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT users_role_check CHECK (role IN ('customer', 'admin'))
);

-- Case-insensitive uniqueness of emails.
CREATE UNIQUE INDEX users_email_unique_idx ON users (lower(email));

-- ============ categories ============
CREATE TABLE categories (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(120) NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT categories_name_unique UNIQUE (name),
  CONSTRAINT categories_slug_unique UNIQUE (slug)
);

-- ============ turfs ============
CREATE TABLE turfs (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name           VARCHAR(150) NOT NULL,
  description    TEXT,
  location       VARCHAR(255) NOT NULL,
  city           VARCHAR(100) NOT NULL,
  price_per_hour NUMERIC(10, 2) NOT NULL,
  facilities     TEXT[] NOT NULL DEFAULT '{}',
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_by     BIGINT REFERENCES users (id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT turfs_price_per_hour_check CHECK (price_per_hour > 0)
);

CREATE INDEX turfs_city_idx ON turfs (city);
CREATE INDEX turfs_is_active_idx ON turfs (is_active);

-- ============ turf_images ============
CREATE TABLE turf_images (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  turf_id    BIGINT NOT NULL REFERENCES turfs (id) ON DELETE CASCADE,
  url        VARCHAR(500) NOT NULL,
  alt_text   VARCHAR(255),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX turf_images_turf_id_idx ON turf_images (turf_id);

-- ============ turf_slots ============
CREATE TABLE turf_slots (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  turf_id      BIGINT NOT NULL REFERENCES turfs (id) ON DELETE CASCADE,
  slot_date    DATE NOT NULL,
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  price        NUMERIC(10, 2) NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT turf_slots_time_check CHECK (end_time > start_time),
  CONSTRAINT turf_slots_price_check CHECK (price >= 0),
  -- Prevents duplicate slots for the same turf/date/start time.
  CONSTRAINT turf_slots_unique_slot UNIQUE (turf_id, slot_date, start_time)
);

CREATE INDEX turf_slots_turf_date_idx ON turf_slots (turf_id, slot_date);

-- ============ bookings ============
CREATE TABLE bookings (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  booking_reference VARCHAR(20) NOT NULL,
  user_id           BIGINT NOT NULL REFERENCES users (id),
  turf_id           BIGINT NOT NULL REFERENCES turfs (id),
  slot_id           BIGINT NOT NULL REFERENCES turf_slots (id),
  status            VARCHAR(20) NOT NULL DEFAULT 'confirmed',
  total_price       NUMERIC(10, 2) NOT NULL,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  cancelled_at      TIMESTAMPTZ,
  CONSTRAINT bookings_status_check CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  CONSTRAINT bookings_total_price_check CHECK (total_price >= 0),
  CONSTRAINT bookings_booking_reference_unique UNIQUE (booking_reference)
);

CREATE INDEX bookings_user_id_idx ON bookings (user_id);
CREATE INDEX bookings_turf_id_idx ON bookings (turf_id);
CREATE INDEX bookings_slot_id_idx ON bookings (slot_id);
CREATE INDEX bookings_status_idx ON bookings (status);

-- Database-level double-booking prevention: a slot can have at most one
-- confirmed booking at a time. Cancelled bookings free the slot for rebooking.
CREATE UNIQUE INDEX bookings_slot_confirmed_unique_idx
  ON bookings (slot_id) WHERE status = 'confirmed';

-- ============ products ============
CREATE TABLE products (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id    BIGINT NOT NULL REFERENCES categories (id),
  name           VARCHAR(150) NOT NULL,
  slug           VARCHAR(180) NOT NULL,
  description    TEXT,
  brand          VARCHAR(100),
  price          NUMERIC(10, 2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT products_price_check CHECK (price > 0),
  CONSTRAINT products_stock_check CHECK (stock_quantity >= 0),
  CONSTRAINT products_slug_unique UNIQUE (slug)
);

CREATE INDEX products_category_id_idx ON products (category_id);
CREATE INDEX products_is_active_idx ON products (is_active);

-- ============ product_images ============
CREATE TABLE product_images (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  url        VARCHAR(500) NOT NULL,
  alt_text   VARCHAR(255),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX product_images_product_id_idx ON product_images (product_id);

-- ============ cart_items ============
CREATE TABLE cart_items (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  quantity   INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT cart_items_quantity_check CHECK (quantity > 0),
  CONSTRAINT cart_items_user_product_unique UNIQUE (user_id, product_id)
);

CREATE INDEX cart_items_user_id_idx ON cart_items (user_id);

-- ============ orders ============
CREATE TABLE orders (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_reference VARCHAR(20) NOT NULL,
  user_id         BIGINT NOT NULL REFERENCES users (id),
  status          VARCHAR(20) NOT NULL DEFAULT 'pending',
  total_amount    NUMERIC(10, 2) NOT NULL,
  recipient_name  VARCHAR(100) NOT NULL,
  phone           VARCHAR(20) NOT NULL,
  address_line1   VARCHAR(255) NOT NULL,
  address_line2   VARCHAR(255),
  city            VARCHAR(100) NOT NULL,
  state           VARCHAR(100) NOT NULL,
  postal_code     VARCHAR(20) NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT orders_status_check CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  CONSTRAINT orders_total_amount_check CHECK (total_amount >= 0),
  CONSTRAINT orders_order_reference_unique UNIQUE (order_reference)
);

CREATE INDEX orders_user_id_idx ON orders (user_id);
CREATE INDEX orders_status_idx ON orders (status);

-- ============ order_items ============
-- product_name and unit_price are snapshots taken at purchase time so order
-- history stays accurate if products change later. The FK prevents deleting a
-- product that appears in an order (ON DELETE NO ACTION by default).
CREATE TABLE order_items (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id     BIGINT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id   BIGINT NOT NULL REFERENCES products (id),
  product_name VARCHAR(150) NOT NULL,
  unit_price   NUMERIC(10, 2) NOT NULL,
  quantity     INT NOT NULL,
  CONSTRAINT order_items_quantity_check CHECK (quantity > 0),
  CONSTRAINT order_items_unit_price_check CHECK (unit_price >= 0)
);

CREATE INDEX order_items_order_id_idx ON order_items (order_id);
CREATE INDEX order_items_product_id_idx ON order_items (product_id);

-- ============ reviews ============
-- A review targets exactly one of a turf or a product.
CREATE TABLE reviews (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  turf_id    BIGINT REFERENCES turfs (id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES products (id) ON DELETE CASCADE,
  rating     INT NOT NULL,
  comment    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT reviews_rating_check CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT reviews_target_check CHECK ((turf_id IS NOT NULL) <> (product_id IS NOT NULL))
);

-- One review per user per turf/product.
CREATE UNIQUE INDEX reviews_user_turf_unique_idx
  ON reviews (user_id, turf_id) WHERE turf_id IS NOT NULL;
CREATE UNIQUE INDEX reviews_user_product_unique_idx
  ON reviews (user_id, product_id) WHERE product_id IS NOT NULL;
CREATE INDEX reviews_turf_id_idx ON reviews (turf_id);
CREATE INDEX reviews_product_id_idx ON reviews (product_id);
