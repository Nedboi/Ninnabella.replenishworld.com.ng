-- Set Ninna Bella shop coordinates to Ikeja, Lagos so location/distance search finds it.
-- (The shop has 3 branches; the shop-level lat/lng is used for distance search.)
UPDATE shops SET latitude = 6.6172, longitude = 3.3372 WHERE slug = 'ninna-bella';