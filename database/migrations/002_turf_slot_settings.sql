-- Migration 002 — Turf slot settings (Phase 6)
-- Adds operating-hours and slot-duration configuration to each turf so admins
-- can control when slots are generated and how long each slot lasts.

ALTER TABLE turfs
  ADD COLUMN open_time TIME NOT NULL DEFAULT '06:00',
  ADD COLUMN close_time TIME NOT NULL DEFAULT '22:00',
  ADD COLUMN slot_duration_minutes INT NOT NULL DEFAULT 60,
  ADD CONSTRAINT turfs_slot_duration_check
    CHECK (slot_duration_minutes IN (15, 30, 60, 90, 120)),
  ADD CONSTRAINT turfs_operating_hours_check CHECK (close_time > open_time);
