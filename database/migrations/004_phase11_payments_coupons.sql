-- Phase 11: payments tracking, discount coupons and turf map coordinates.

-- Online payment records (Razorpay). One payment belongs to either an order
-- or a booking, so the two FKs are mutually exclusive.
CREATE TABLE IF NOT EXISTS payments (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id            BIGINT REFERENCES orders(id) ON DELETE CASCADE,
    booking_id          BIGINT REFERENCES bookings(id) ON DELETE CASCADE,
    provider            VARCHAR(30) NOT NULL DEFAULT 'razorpay',
    provider_order_id   VARCHAR(100) NOT NULL,
    provider_payment_id VARCHAR(100),
    provider_signature  TEXT,
    amount              NUMERIC(10,2) NOT NULL,
    currency            VARCHAR(5) NOT NULL DEFAULT 'INR',
    status              VARCHAR(15) NOT NULL DEFAULT 'created',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT payments_amount_check CHECK (amount >= 0),
    CONSTRAINT payments_status_check CHECK (status IN ('created', 'paid', 'failed')),
    CONSTRAINT payments_target_check CHECK ((order_id IS NOT NULL) <> (booking_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS payments_order_id_idx ON payments(order_id);
CREATE INDEX IF NOT EXISTS payments_provider_order_id_idx ON payments(provider_order_id);

-- Discount coupons. Codes are stored uppercase and unique. `used_count` is
-- incremented inside the checkout transaction while the row is locked.
CREATE TABLE IF NOT EXISTS coupons (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code                VARCHAR(30) NOT NULL,
    description         VARCHAR(255),
    discount_type       VARCHAR(10) NOT NULL,
    discount_value      NUMERIC(10,2) NOT NULL,
    min_order_amount    NUMERIC(10,2) NOT NULL DEFAULT 0,
    max_discount_amount NUMERIC(10,2),
    valid_from          TIMESTAMPTZ NOT NULL DEFAULT now(),
    valid_until         TIMESTAMPTZ NOT NULL,
    usage_limit         INTEGER,
    used_count          INTEGER NOT NULL DEFAULT 0,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT coupons_code_unique UNIQUE (code),
    CONSTRAINT coupons_code_format_check CHECK (code = upper(code) AND length(code) >= 3),
    CONSTRAINT coupons_discount_type_check CHECK (discount_type IN ('percent', 'fixed')),
    CONSTRAINT coupons_discount_value_check CHECK (discount_value > 0),
    CONSTRAINT coupons_percent_cap_check CHECK (discount_type <> 'percent' OR discount_value <= 100),
    CONSTRAINT coupons_validity_check CHECK (valid_until > valid_from),
    CONSTRAINT coupons_usage_limit_check CHECK (usage_limit IS NULL OR usage_limit > 0),
    CONSTRAINT coupons_used_count_check CHECK (used_count >= 0)
);

-- Order history keeps the coupon reference (discount applied at purchase
-- time); deleting a coupon later must not break old orders.
ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS coupon_id BIGINT REFERENCES coupons(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0;
ALTER TABLE orders
    DROP CONSTRAINT IF EXISTS orders_discount_amount_check;
ALTER TABLE orders
    ADD CONSTRAINT orders_discount_amount_check CHECK (discount_amount >= 0);

-- Map coordinates for the turf detail page (OpenStreetMap embed).
ALTER TABLE turfs
    ADD COLUMN IF NOT EXISTS latitude NUMERIC(9,6),
    ADD COLUMN IF NOT EXISTS longitude NUMERIC(9,6);
ALTER TABLE turfs
    DROP CONSTRAINT IF EXISTS turfs_coordinates_check;
ALTER TABLE turfs
    ADD CONSTRAINT turfs_coordinates_check
    CHECK ((latitude IS NULL AND longitude IS NULL) OR (latitude IS NOT NULL AND longitude IS NOT NULL));
ALTER TABLE turfs
    DROP CONSTRAINT IF EXISTS turfs_latitude_range_check;
ALTER TABLE turfs
    ADD CONSTRAINT turfs_latitude_range_check CHECK (latitude IS NULL OR (latitude BETWEEN -90 AND 90));
ALTER TABLE turfs
    DROP CONSTRAINT IF EXISTS turfs_longitude_range_check;
ALTER TABLE turfs
    ADD CONSTRAINT turfs_longitude_range_check CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180));
