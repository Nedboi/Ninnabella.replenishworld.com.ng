-- NINNABELLA MASSAGE SERVICES SETUP (idempotent)
CREATE TABLE IF NOT EXISTS `service_prices` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `service_id` BIGINT UNSIGNED NOT NULL,
  `city_id` BIGINT UNSIGNED NOT NULL,
  `price` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL, `updated_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`), UNIQUE KEY `sp_service_city` (`service_id`,`city_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `categories` (`uuid`,`slug`,`keywords`,`parent_id`,`type`,`active`,`status`,`shop_id`,`created_at`,`updated_at`)
SELECT UUID(),'massage-services','massage',0,11,1,'published',540,NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `slug`='massage-services');
SET @cat := (SELECT `id` FROM `categories` WHERE `slug`='massage-services' LIMIT 1);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'nuru-massage', @cat, 540, 'accepted', 48375, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='nuru-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,53750,NOW(),NOW() FROM services s WHERE s.slug='nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,48375,NOW(),NOW() FROM services s WHERE s.slug='nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,48375,NOW(),NOW() FROM services s WHERE s.slug='nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Nuru Massage' FROM services s WHERE s.slug='nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'nuru-gel-massage', @cat, 540, 'accepted', 64500, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='nuru-gel-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,64500,NOW(),NOW() FROM services s WHERE s.slug='nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,64500,NOW(),NOW() FROM services s WHERE s.slug='nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,64500,NOW(),NOW() FROM services s WHERE s.slug='nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Nuru Gel Massage' FROM services s WHERE s.slug='nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'kings-nuru-gel-massage', @cat, 540, 'accepted', 129000, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='kings-nuru-gel-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,129000,NOW(),NOW() FROM services s WHERE s.slug='kings-nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,129000,NOW(),NOW() FROM services s WHERE s.slug='kings-nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,129000,NOW(),NOW() FROM services s WHERE s.slug='kings-nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Kings Nuru Gel Massage' FROM services s WHERE s.slug='kings-nuru-gel-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'kings-nuru-massage', @cat, 540, 'accepted', 96750, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='kings-nuru-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,107500,NOW(),NOW() FROM services s WHERE s.slug='kings-nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,96750,NOW(),NOW() FROM services s WHERE s.slug='kings-nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,96750,NOW(),NOW() FROM services s WHERE s.slug='kings-nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Kings Nuru Massage' FROM services s WHERE s.slug='kings-nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'kings-premium-nuru', @cat, 540, 'accepted', 145125, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='kings-premium-nuru' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,161250,NOW(),NOW() FROM services s WHERE s.slug='kings-premium-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,145125,NOW(),NOW() FROM services s WHERE s.slug='kings-premium-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,145125,NOW(),NOW() FROM services s WHERE s.slug='kings-premium-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Kings Premium Nuru' FROM services s WHERE s.slug='kings-premium-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'nuru-gel-premium', @cat, 540, 'accepted', 193500, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='nuru-gel-premium' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,193500,NOW(),NOW() FROM services s WHERE s.slug='nuru-gel-premium' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,193500,NOW(),NOW() FROM services s WHERE s.slug='nuru-gel-premium' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,193500,NOW(),NOW() FROM services s WHERE s.slug='nuru-gel-premium' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Nuru Gel Premium' FROM services s WHERE s.slug='nuru-gel-premium' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'soapy-nuru', @cat, 540, 'accepted', 48375, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='soapy-nuru' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,48375,NOW(),NOW() FROM services s WHERE s.slug='soapy-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,48375,NOW(),NOW() FROM services s WHERE s.slug='soapy-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Soapy Nuru' FROM services s WHERE s.slug='soapy-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'kings-erotic', @cat, 540, 'accepted', 75250, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='kings-erotic' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,86000,NOW(),NOW() FROM services s WHERE s.slug='kings-erotic' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,75250,NOW(),NOW() FROM services s WHERE s.slug='kings-erotic' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,75250,NOW(),NOW() FROM services s WHERE s.slug='kings-erotic' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Kings Erotic' FROM services s WHERE s.slug='kings-erotic' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'soapy-erotic', @cat, 540, 'accepted', 37625, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='soapy-erotic' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,37625,NOW(),NOW() FROM services s WHERE s.slug='soapy-erotic' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,37625,NOW(),NOW() FROM services s WHERE s.slug='soapy-erotic' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Soapy Erotic' FROM services s WHERE s.slug='soapy-erotic' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'thai-massage', @cat, 540, 'accepted', 32250, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='thai-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,37650,NOW(),NOW() FROM services s WHERE s.slug='thai-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,32250,NOW(),NOW() FROM services s WHERE s.slug='thai-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,32250,NOW(),NOW() FROM services s WHERE s.slug='thai-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Thai Massage' FROM services s WHERE s.slug='thai-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'swedish-massage', @cat, 540, 'accepted', 26875, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='swedish-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,32250,NOW(),NOW() FROM services s WHERE s.slug='swedish-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,26875,NOW(),NOW() FROM services s WHERE s.slug='swedish-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,26875,NOW(),NOW() FROM services s WHERE s.slug='swedish-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Swedish Massage' FROM services s WHERE s.slug='swedish-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'hot-stone-massage', @cat, 540, 'accepted', 32250, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='hot-stone-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,32250,NOW(),NOW() FROM services s WHERE s.slug='hot-stone-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,32250,NOW(),NOW() FROM services s WHERE s.slug='hot-stone-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,32250,NOW(),NOW() FROM services s WHERE s.slug='hot-stone-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Hot Stone Massage' FROM services s WHERE s.slug='hot-stone-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'erotic-massage', @cat, 540, 'accepted', 37625, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='erotic-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,43000,NOW(),NOW() FROM services s WHERE s.slug='erotic-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,37625,NOW(),NOW() FROM services s WHERE s.slug='erotic-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,37625,NOW(),NOW() FROM services s WHERE s.slug='erotic-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Erotic Massage' FROM services s WHERE s.slug='erotic-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'deep-tissue-massage', @cat, 540, 'accepted', 32250, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='deep-tissue-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,37650,NOW(),NOW() FROM services s WHERE s.slug='deep-tissue-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,32250,NOW(),NOW() FROM services s WHERE s.slug='deep-tissue-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,32250,NOW(),NOW() FROM services s WHERE s.slug='deep-tissue-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Deep Tissue Massage' FROM services s WHERE s.slug='deep-tissue-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'lingam-yoni-massage', @cat, 540, 'accepted', 37625, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='lingam-yoni-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,32250,NOW(),NOW() FROM services s WHERE s.slug='lingam-yoni-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,37625,NOW(),NOW() FROM services s WHERE s.slug='lingam-yoni-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,37625,NOW(),NOW() FROM services s WHERE s.slug='lingam-yoni-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Lingam/Yoni Massage' FROM services s WHERE s.slug='lingam-yoni-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'head-massage-30', @cat, 540, 'accepted', 19350, 'fixed', 30, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='head-massage-30' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,19350,NOW(),NOW() FROM services s WHERE s.slug='head-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,19350,NOW(),NOW() FROM services s WHERE s.slug='head-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,19350,NOW(),NOW() FROM services s WHERE s.slug='head-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Head Massage (30min session)' FROM services s WHERE s.slug='head-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'leg-massage-30', @cat, 540, 'accepted', 19350, 'fixed', 30, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='leg-massage-30' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,19350,NOW(),NOW() FROM services s WHERE s.slug='leg-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,19350,NOW(),NOW() FROM services s WHERE s.slug='leg-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,19350,NOW(),NOW() FROM services s WHERE s.slug='leg-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Leg Massage (30min session)' FROM services s WHERE s.slug='leg-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'back-massage-30', @cat, 540, 'accepted', 19350, 'fixed', 30, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='back-massage-30' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,19350,NOW(),NOW() FROM services s WHERE s.slug='back-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,19350,NOW(),NOW() FROM services s WHERE s.slug='back-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,19350,NOW(),NOW() FROM services s WHERE s.slug='back-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Back Massage (30min session)' FROM services s WHERE s.slug='back-massage-30' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'combo-swedish-deep', @cat, 540, 'accepted', 43000, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='combo-swedish-deep' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,43000,NOW(),NOW() FROM services s WHERE s.slug='combo-swedish-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,43000,NOW(),NOW() FROM services s WHERE s.slug='combo-swedish-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,43000,NOW(),NOW() FROM services s WHERE s.slug='combo-swedish-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Combination of Swedish & Deep Tissue Massage' FROM services s WHERE s.slug='combo-swedish-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'combo-nuru-deep', @cat, 540, 'accepted', 69875, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='combo-nuru-deep' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,64500,NOW(),NOW() FROM services s WHERE s.slug='combo-nuru-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,69875,NOW(),NOW() FROM services s WHERE s.slug='combo-nuru-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,69875,NOW(),NOW() FROM services s WHERE s.slug='combo-nuru-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Combination of Nuru & Deep Tissue Massage' FROM services s WHERE s.slug='combo-nuru-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'combo-erotic-deep', @cat, 540, 'accepted', 53750, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='combo-erotic-deep' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,1,53750,NOW(),NOW() FROM services s WHERE s.slug='combo-erotic-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,3,53750,NOW(),NOW() FROM services s WHERE s.slug='combo-erotic-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Combination of Erotic & Deep Tissue Massage' FROM services s WHERE s.slug='combo-erotic-deep' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'kings-premium-er', @cat, 540, 'accepted', 129000, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='kings-premium-er' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,129000,NOW(),NOW() FROM services s WHERE s.slug='kings-premium-er' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Kings Premium Erotic' FROM services s WHERE s.slug='kings-premium-er' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'couple-er-massage', @cat, 540, 'accepted', 86000, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='couple-er-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,86000,NOW(),NOW() FROM services s WHERE s.slug='couple-er-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Couple Erotic Massage' FROM services s WHERE s.slug='couple-er-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'couple-nuru-massage', @cat, 540, 'accepted', 107500, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='couple-nuru-massage' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,107500,NOW(),NOW() FROM services s WHERE s.slug='couple-nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Couple Nuru Massage' FROM services s WHERE s.slug='couple-nuru-massage' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO `services` (`slug`,`category_id`,`shop_id`,`status`,`price`,`pricing_unit`,`interval`,`pause`,`created_at`,`updated_at`)
SELECT 'combo-lingam-nuru', @cat, 540, 'accepted', 75250, 'fixed', 60, 10, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `services` WHERE `slug`='combo-lingam-nuru' AND `shop_id`=540);
INSERT INTO `service_prices` (`service_id`,`city_id`,`price`,`created_at`,`updated_at`)
SELECT s.id,2,75250,NOW(),NOW() FROM services s WHERE s.slug='combo-lingam-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE price=VALUES(price);
INSERT INTO `service_translations` (`service_id`,`locale`,`title`)
SELECT s.id,'en','Combination of Lingam & Nuru Massage' FROM services s WHERE s.slug='combo-lingam-nuru' AND s.shop_id=540 ON DUPLICATE KEY UPDATE title=VALUES(title);

UPDATE services SET img='/img/services/massage.jpg' WHERE shop_id=540 AND category_id=@cat AND (img IS NULL OR img='');
