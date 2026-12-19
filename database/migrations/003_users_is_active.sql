-- 003_users_is_active.sql
-- Phase 10: admin customer management uses soft deactivate, matching the
-- products/turfs pattern. Deactivated users cannot sign in; their bookings
-- and orders are preserved.

ALTER TABLE users ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;
