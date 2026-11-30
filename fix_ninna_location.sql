-- Set coordinates for ALL shops that have a Lagos (Ikeja) location.
-- Currently 1 shop: Ninna Bella (#540). Uses the subquery so any future
-- Lagos-location shops are also updated.
UPDATE shops
SET latitude = 6.6172, longitude = 3.3372
WHERE id IN (SELECT shop_id FROM shop_locations WHERE city_id = 1);