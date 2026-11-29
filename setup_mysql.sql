-- Create universal MySQL user with the specified password
DROP USER IF EXISTS 'universal'@'localhost';
CREATE USER 'universal'@'localhost' IDENTIFIED BY '835568Io!';

-- Create databases for the project components
DROP DATABASE IF EXISTS ibeauty_new;
CREATE DATABASE ibeauty_new CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Grant all privileges on all project databases to universal
GRANT ALL PRIVILEGES ON ibeauty_new.* TO 'universal'@'localhost';
GRANT ALL PRIVILEGES ON *.* TO 'universal'@'localhost' WITH GRANT OPTION;

FLUSH PRIVILEGES;

SELECT 'MySQL setup complete' AS status;
SELECT user, host FROM mysql.user WHERE user='universal';
SHOW DATABASES;
