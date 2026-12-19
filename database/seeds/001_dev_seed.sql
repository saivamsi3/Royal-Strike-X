-- ============================================================================
-- ROYAL STRIKE-X — 001_dev_seed.sql (development only)
-- Idempotent demo data: dev users (bcrypt hashes via pgcrypto), categories,
-- products, turfs, turf images and 7 days of hourly slots.
--
-- Dev credentials (NEVER use in production):
--   admin@royalstrihex.dev    / Admin@123    (role: admin)
--   customer@royalstrihex.dev / Customer@123 (role: customer)
--
-- Image URLs are local placeholder paths; real uploads arrive with their
-- feature phases (5 and 8).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============ users ============
INSERT INTO users (name, email, password_hash, phone, role)
VALUES
  ('RSX Admin', 'admin@royalstrihex.dev', crypt('Admin@123', gen_salt('bf', 10)), NULL, 'admin'),
  ('Demo Customer', 'customer@royalstrihex.dev', crypt('Customer@123', gen_salt('bf', 10)), NULL, 'customer')
ON CONFLICT (lower(email)) DO NOTHING;

-- ============ categories ============
INSERT INTO categories (name, slug, description)
VALUES
  ('Bats', 'bats', 'Kashmir and English willow cricket bats'),
  ('Balls', 'balls', 'Leather, tennis and practice cricket balls'),
  ('Protective Gear', 'protective-gear', 'Pads, gloves, helmets and guards'),
  ('Footwear', 'footwear', 'Cricket spikes and turf shoes'),
  ('Kit Bags', 'kit-bags', 'Cricket kits and kit bags'),
  ('Accessories', 'accessories', 'Grips, stumps, training aids and more')
ON CONFLICT (slug) DO NOTHING;

-- ============ turfs ============
INSERT INTO turfs (name, description, location, city, price_per_hour, facilities, is_active, latitude, longitude)
SELECT v.name, v.description, v.location, v.city, v.price_per_hour, v.facilities::text[], TRUE, v.latitude, v.longitude
FROM (VALUES
  ('Royal Strike Arena',
   'Premium floodlit box cricket turf with high-quality netting and a true bounce surface.',
   'Plot 12, Sports Complex Road, Gachibowli', 'Hyderabad', 800.00,
   '{"Floodlights","Free Parking","Drinking Water","Washroom","First Aid","Spectator Seating"}',
   17.440100, 78.348000),
  ('Greenfield Cricket Turf',
   'Full-length natural-grass practice turf with bowling machines available on request.',
   'Survey 45, Greenfield Layout, Whitefield', 'Bengaluru', 650.00,
   '{"Floodlights","Bowling Machine","Free Parking","Washroom"}',
   12.969800, 77.750000),
  ('Champions Turf Ground',
   'Open turf ground suitable for matches, with scoreboard and pavilion seating.',
   'Sector 21, Champions Avenue, Andheri East', 'Mumbai', 950.00,
   '{"Floodlights","Scoreboard","Pavilion","Free Parking","Drinking Water","Washroom","First Aid"}',
   19.113600, 72.869700)
) AS v(name, description, location, city, price_per_hour, facilities, latitude, longitude)
WHERE NOT EXISTS (SELECT 1 FROM turfs t WHERE t.name = v.name);

-- ============ turf_images ============
INSERT INTO turf_images (turf_id, url, alt_text, is_primary, sort_order)
SELECT t.id, v.url, v.alt_text, v.is_primary, v.sort_order
FROM (VALUES
  ('Royal Strike Arena', '/images/turfs/royal-strike-arena-1.jpg', 'Royal Strike Arena turf under floodlights', TRUE, 0),
  ('Royal Strike Arena', '/images/turfs/royal-strike-arena-2.jpg', 'Royal Strike Arena netting and seating', FALSE, 1),
  ('Greenfield Cricket Turf', '/images/turfs/greenfield-1.jpg', 'Greenfield turf batting nets', TRUE, 0),
  ('Champions Turf Ground', '/images/turfs/champions-1.jpg', 'Champions Turf Ground aerial view', TRUE, 0)
) AS v(turf_name, url, alt_text, is_primary, sort_order)
JOIN turfs t ON t.name = v.turf_name
WHERE NOT EXISTS (SELECT 1 FROM turf_images ti WHERE ti.turf_id = t.id);

-- ============ turf_slots (next 7 days, hourly 06:00–22:00) ============
INSERT INTO turf_slots (turf_id, slot_date, start_time, end_time, price, is_available)
SELECT t.id,
       d::date,
       make_time(h.hour, 0, 0),
       make_time(h.hour + 1, 0, 0),
       t.price_per_hour,
       TRUE
FROM turfs t
CROSS JOIN generate_series(CURRENT_DATE, CURRENT_DATE + INTERVAL '6 days', INTERVAL '1 day') AS d
CROSS JOIN generate_series(6, 21) AS h(hour)
WHERE t.name IN ('Royal Strike Arena', 'Greenfield Cricket Turf', 'Champions Turf Ground')
  AND NOT EXISTS (SELECT 1 FROM turf_slots s WHERE s.turf_id = t.id);

-- ============ products ============
INSERT INTO products (category_id, name, slug, description, brand, price, stock_quantity, is_active)
SELECT c.id, v.name, v.slug, v.description, v.brand, v.price, v.stock_quantity, TRUE
FROM (VALUES
  ('bats', 'SS Ton English Willow Bat', 'ss-ton-english-willow-bat', 'Grade-1 English willow bat with premium grip and cover.', 'SS', 12500.00, 8),
  ('bats', 'Kashmir Willow Practice Bat', 'kashmir-willow-practice-bat', 'Durable Kashmir willow bat ideal for turf practice sessions.', 'SG', 2200.00, 25),
  ('balls', 'Leather Cricket Ball (Pack of 3)', 'leather-cricket-ball-3-pack', 'Match-grade alum-tanned leather balls, 156g.', 'SG', 1850.00, 40),
  ('protective-gear', 'Cricket Batting Pads', 'cricket-batting-pads', 'Lightweight batting pads with high-density foam bolsters.', 'SG', 2899.00, 18),
  ('protective-gear', 'Cricket Helmet with Grill', 'cricket-helmet-with-grill', 'Steel-grill helmet with adjustable fit and moisture-wicking liner.', 'SS', 2400.00, 15),
  ('footwear', 'Cricket Spikes Shoes', 'cricket-spikes-shoes', 'Full rubber-stud spikes for turf grip and comfort.', 'Puma', 4599.00, 12),
  ('kit-bags', 'Pro Cricket Kit Bag', 'pro-cricket-kit-bag', 'Wheelie kit bag with bat sleeve and ventilated shoe pocket.', 'SG', 3300.00, 10),
  ('accessories', 'Bat Grip (Pack of 2)', 'bat-grip-2-pack', 'High-tack rubber bat grips, assorted colours.', 'GM', 350.00, 60),
  -- MRF full kit (Phase 12 addition, user request)
  ('bats', 'MRF Genius Grand Edition Bat', 'mrf-genius-grand-edition-bat', 'Grade-1 English willow "Genius" profile bat with massive edges and a mid sweet spot.', 'MRF', 24999.00, 6),
  ('bats', 'MRF Genius Chase Master Bat', 'mrf-genius-chase-master-bat', 'Premium English willow bat with a full spine profile for front-foot play.', 'MRF', 17999.00, 8),
  ('bats', 'MRF Genius Run Machine Kashmir Bat', 'mrf-genius-run-machine-kashmir-bat', 'Durable Kashmir willow bat with the Genius shape, ideal for club and turf play.', 'MRF', 5999.00, 15),
  ('balls', 'MRF Match Leather Ball (Pack of 2)', 'mrf-match-leather-ball-2-pack', 'Four-piece alum-tanned leather match balls, 156g, hand-stitched.', 'MRF', 1450.00, 30),
  ('balls', 'MRF Training Tennis Ball (Pack of 6)', 'mrf-training-tennis-ball-6-pack', 'Heavy-duty cricket tennis balls for net and turf training.', 'MRF', 899.00, 50),
  ('protective-gear', 'MRF Genius Batting Pads', 'mrf-genius-batting-pads', 'Lightweight pads with high-density foam and a contoured knee roll.', 'MRF', 3499.00, 12),
  ('protective-gear', 'MRF Genius Batting Gloves', 'mrf-genius-batting-gloves', 'Sheepskin-leather gloves with fibre inserts for the top hand.', 'MRF', 2299.00, 14),
  ('protective-gear', 'MRF Genius Cricket Helmet', 'mrf-genius-cricket-helmet', 'Titanium-grill helmet with adjustable fit and moisture-wicking liner.', 'MRF', 2899.00, 10),
  ('protective-gear', 'MRF Genius Thigh Guard', 'mrf-genius-thigh-guard', 'Low-profile thigh guard with strap fitting for free movement.', 'MRF', 899.00, 20),
  ('footwear', 'MRF Sprint Spikes Shoes', 'mrf-sprint-spikes-shoes', 'Full rubber-stud cricket spikes with a cushioned midsole for turf grip.', 'MRF', 4299.00, 10),
  ('footwear', 'MRF Virat Kohli Edition Cricket Shoes', 'mrf-virat-kohli-edition-cricket-shoes', 'Virat Kohli signature cricket shoes with a lightweight mesh upper and rubber studs for turf grip.', 'MRF', 4999.00, 18),
  ('kit-bags', 'MRF Pro Wheelie Kit Bag', 'mrf-pro-wheelie-kit-bag', 'Wheelie kit bag with a bat sleeve, helmet pocket and ventilated shoe section.', 'MRF', 5499.00, 8),
  ('accessories', 'MRF Premium Bat Cover', 'mrf-premium-bat-cover', 'Padded bat cover with a shoulder strap to protect your willow.', 'MRF', 699.00, 25)
) AS v(category_slug, name, slug, description, brand, price, stock_quantity)
JOIN categories c ON c.slug = v.category_slug
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = v.slug);

-- ============ product_images ============
INSERT INTO product_images (product_id, url, alt_text, is_primary, sort_order)
SELECT p.id, v.url, v.alt_text, TRUE, 0
FROM (VALUES
  ('ss-ton-english-willow-bat', '/images/products/ss-ton-english-willow-bat.jpg', 'SS Ton English Willow Bat'),
  ('kashmir-willow-practice-bat', '/images/products/kashmir-willow-practice-bat.jpg', 'Kashmir Willow Practice Bat'),
  ('leather-cricket-ball-3-pack', '/images/products/leather-cricket-ball-3-pack.jpg', 'Leather Cricket Balls'),
  ('cricket-batting-pads', '/images/products/cricket-batting-pads.jpg', 'Cricket Batting Pads'),
  ('cricket-helmet-with-grill', '/images/products/cricket-helmet-with-grill.jpg', 'Cricket Helmet with Grill'),
  ('cricket-spikes-shoes', '/images/products/cricket-spikes-shoes.jpg', 'Cricket Spikes Shoes'),
  ('pro-cricket-kit-bag', '/images/products/pro-cricket-kit-bag.jpg', 'Pro Cricket Kit Bag'),
  ('bat-grip-2-pack', '/images/products/bat-grip-2-pack.jpg', 'Bat Grips'),
  ('mrf-genius-grand-edition-bat', '/images/products/mrf-genius-grand-edition-bat.jpg', 'MRF Genius Grand Edition Bat'),
  ('mrf-genius-chase-master-bat', '/images/products/mrf-genius-chase-master-bat.jpg', 'MRF Genius Chase Master Bat'),
  ('mrf-genius-run-machine-kashmir-bat', '/images/products/mrf-genius-run-machine-kashmir-bat.jpg', 'MRF Genius Run Machine Kashmir Bat'),
  ('mrf-match-leather-ball-2-pack', '/images/products/mrf-match-leather-ball-2-pack.jpg', 'MRF Match Leather Balls'),
  ('mrf-training-tennis-ball-6-pack', '/images/products/mrf-training-tennis-ball-6-pack.jpg', 'MRF Training Tennis Balls'),
  ('mrf-genius-batting-pads', '/images/products/mrf-genius-batting-pads.jpg', 'MRF Genius Batting Pads'),
  ('mrf-genius-batting-gloves', '/images/products/mrf-genius-batting-gloves.jpg', 'MRF Genius Batting Gloves'),
  ('mrf-genius-cricket-helmet', '/images/products/mrf-genius-cricket-helmet.jpg', 'MRF Genius Cricket Helmet'),
  ('mrf-genius-thigh-guard', '/images/products/mrf-genius-thigh-guard.jpg', 'MRF Genius Thigh Guard'),
  ('mrf-sprint-spikes-shoes', '/images/products/mrf-sprint-spikes-shoes.jpg', 'MRF Sprint Spikes Shoes'),
  ('mrf-virat-kohli-edition-cricket-shoes', '/images/products/mrf-virat-kohli-edition-cricket-shoes.jpg', 'MRF Virat Kohli Edition Cricket Shoes'),
  ('mrf-pro-wheelie-kit-bag', '/images/products/mrf-pro-wheelie-kit-bag.jpg', 'MRF Pro Wheelie Kit Bag'),
  ('mrf-premium-bat-cover', '/images/products/mrf-premium-bat-cover.jpg', 'MRF Premium Bat Cover')
) AS v(product_slug, url, alt_text)
JOIN products p ON p.slug = v.product_slug
WHERE NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id);
