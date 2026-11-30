-- Fix story video URLs: point from localhost to the live backend domain.
-- Run in phpMyAdmin (select the DB first).
UPDATE stories
SET file_urls = REPLACE(file_urls, 'http://127.0.0.1:8000', 'https://backend.replenishworld.com.ng');