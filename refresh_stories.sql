-- Refresh all stories so they start from NOW (28th Nov) and last the next 48 hours.
-- Run in phpMyAdmin: select the database (hsemanag_ninna) -> SQL tab -> paste -> Go.
UPDATE stories SET created_at = NOW(), updated_at = NOW();