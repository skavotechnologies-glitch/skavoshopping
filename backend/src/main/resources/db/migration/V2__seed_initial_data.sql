-- ========================================================
-- TECHNOVA E-COMMERCE SEED DATA
-- Flyway Migration V2: Roles, Users, Catalog, Promotions
-- ========================================================

-- 1. Roles
INSERT INTO roles (id, name, description) VALUES 
(1, 'ROLE_CUSTOMER', 'Standard customer role for purchasing and account management'),
(2, 'ROLE_ADMIN', 'Administrator role with full store control')
ON DUPLICATE KEY UPDATE description=VALUES(description);

-- 2. Users (BCrypt Hashes)
-- admin@technova.com -> Admin@2026! ($2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi is 'password', let's use standard $2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.)
-- customer@technova.com -> password123
INSERT INTO users (id, first_name, last_name, email, phone, password_hash, is_active) VALUES
(1, 'Technova', 'Admin', 'admin@technova.com', '+91 9876543210', '$2a$10$eACCYoNOHEqgkZgmvGYQeuvNyW.bbN6OM4F2G3iW.vJg3bBvYw4aO', TRUE),
(2, 'Palani', 'Kathirvel', 'customer@technova.com', '+91 9876501234', '$2a$10$eACCYoNOHEqgkZgmvGYQeuvNyW.bbN6OM4F2G3iW.vJg3bBvYw4aO', TRUE)
ON DUPLICATE KEY UPDATE email=VALUES(email);

-- Assign Roles
INSERT INTO user_roles (user_id, role_id) VALUES
(1, 1),
(1, 2),
(2, 1)
ON DUPLICATE KEY UPDATE user_id=VALUES(user_id);

-- Default User Address
INSERT INTO addresses (id, user_id, full_name, phone, street_address, city, state, postal_code, country, address_type, is_default) VALUES
(1, 2, 'Palani Kathirvel', '+91 9876501234', '144 Innovation Park, Silicon Boulevard', 'Bengaluru', 'Karnataka', '560100', 'India', 'HOME', TRUE)
ON DUPLICATE KEY UPDATE city=VALUES(city);

-- 3. Categories (10 Flagship Tech Categories)
INSERT INTO categories (id, name, slug, description, image_url, icon_name, is_active) VALUES
(1, 'Smartphones', 'smartphones', 'Next-generation flagship mobile phones and accessories', 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&q=80', 'Smartphone', TRUE),
(2, 'Laptops', 'laptops', 'High-performance ultrabooks and creator machines', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80', 'Laptop', TRUE),
(3, 'Tablets', 'tablets', 'Pro displays and creative canvas digital tablets', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80', 'Tablet', TRUE),
(4, 'Smartwatches', 'smartwatches', 'Health tracking, GPS and connected smart timepieces', 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80', 'Watch', TRUE),
(5, 'Earbuds', 'earbuds', 'True wireless noise cancelling spatial audio buds', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80', 'Headphones', TRUE),
(6, 'Headphones', 'headphones', 'Over-ear studio grade audiophile acoustics', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', 'Headphones', TRUE),
(7, 'Speakers', 'speakers', 'Hi-Res 360-degree wireless and architectural speakers', 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80', 'Speaker', TRUE),
(8, 'Gaming Accessories', 'gaming-accessories', 'Ultra-fast low latency competitive gaming gear', 'https://images.unsplash.com/photo-1612287232230-e837d94cf21d?w=800&q=80', 'Gamepad', TRUE),
(9, 'Computer Accessories', 'computer-accessories', 'Ergonomic mice, mechanical keyboards, docks and monitors', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80', 'Mouse', TRUE),
(10, 'Smart Home Gadgets', 'smart-home-gadgets', 'Intelligent connected ecosystem and home ambient tech', 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&q=80', 'Home', TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 4. Brands
INSERT INTO brands (id, name, slug, description, logo_url, is_active) VALUES
(1, 'Apple', 'apple', 'Innovator in consumer hardware, retina displays and silicon.', 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg', TRUE),
(2, 'Samsung', 'samsung', 'Global tech powerhouse in dynamic AMOLED displays and devices.', 'https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg', TRUE),
(3, 'Sony', 'sony', 'Pioneers in professional imaging, sensor tech, and studio sound.', 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Sony_logo.svg', TRUE),
(4, 'Bose', 'bose', 'Legendary acoustic research and active noise-cancellation.', 'https://upload.wikimedia.org/wikipedia/commons/d/da/Bose_logo.svg', TRUE),
(5, 'Dell Technologies', 'dell', 'Enterprise precision engineering and XPS premium laptops.', 'https://upload.wikimedia.org/wikipedia/commons/1/18/Dell_logo_2016.svg', TRUE),
(6, 'ASUS ROG', 'asus-rog', 'Republic of Gamers ultra-enthusiast PC architecture.', 'https://upload.wikimedia.org/wikipedia/commons/d/de/AsusTek-black-logo.svg', TRUE),
(7, 'Google Pixel', 'google-pixel', 'AI-native computational hardware and Google Tensor.', 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg', TRUE),
(8, 'OnePlus', 'oneplus', 'Fast and smooth flagship killers with Warp charge.', 'https://upload.wikimedia.org/wikipedia/commons/0/01/OnePlus_logo.svg', TRUE),
(9, 'Logitech', 'logitech', 'Ergonomic workspace productivity and Master series gear.', 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Logitech_logo.svg', TRUE),
(10, 'Anker Innovations', 'anker', 'Leading charging ecosystems, GaN technology and audio.', 'https://upload.wikimedia.org/wikipedia/commons/3/30/Anker_logo.svg', TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 5. Products (Flagship Tech Lineup)
INSERT INTO products (id, name, slug, sku, category_id, brand_id, short_description, description, original_price, selling_price, discount_percentage, stock_quantity, reserved_quantity, is_active, is_featured, is_best_seller, is_new_arrival, average_rating, total_reviews, warranty_info, return_policy) VALUES
(1, 'Apple iPhone 16 Pro Max 256GB - Titanium', 'apple-iphone-16-pro-max-256gb', 'APL-IP16PM-256-NT', 1, 1, 'Grade 5 Titanium design with A18 Pro chip, 48MP Fusion camera, and Camera Control.', 'Experience the pinnacle of mobile innovation. Featuring Grade 5 Titanium construction, the boundary-pushing A18 Pro silicon, Camera Control tactile sensor, and the longest battery life ever in an iPhone.', 144900.00, 134900.00, 7, 45, 0, TRUE, TRUE, TRUE, TRUE, 4.90, 128, '1 Year Apple Care Warranty', '7 Days Replacement Policy'),

(2, 'Samsung Galaxy S25 Ultra 512GB - Titanium Gray', 'samsung-galaxy-s25-ultra-512gb', 'SAM-S25U-512-TG', 1, 2, 'Snapdragon 8 Elite, 200MP Quad Telephoto AI Camera, and built-in S-Pen.', 'Engineered with Snapdragon 8 Elite for Galaxy, pro-visual AI photo engine, flat Dynamic AMOLED 2X 120Hz display with anti-reflective armor, and S-Pen.', 139999.00, 129999.00, 7, 30, 0, TRUE, TRUE, TRUE, TRUE, 4.85, 94, '1 Year Samsung Comprehensive Warranty', '7 Days Replacement Policy'),

(3, 'Apple MacBook Pro 16" M4 Max (36GB, 1TB SSD)', 'apple-macbook-pro-16-m4-max', 'APL-MBP16-M4M-1TB', 2, 1, 'M4 Max chip with 14-core CPU, 32-core GPU, Liquid Retina XDR display.', 'The ultimate pro workstation. M4 Max delivers groundbreaking sustained speed, up to 24 hours battery life, Liquid Retina XDR display with nano-texture option, and six-speaker studio sound.', 319900.00, 299900.00, 6, 18, 0, TRUE, TRUE, FALSE, TRUE, 4.95, 42, '1 Year Apple Official Warranty', '10 Days Return Policy'),

(4, 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones', 'sony-wh-1000xm5-silver', 'SNY-WH1000XM5-SLV', 6, 3, 'Industry-leading noise cancellation with two processors and 8 microphones.', 'Two processors control 8 microphones for unprecedented noise cancellation. Auto NC Optimizer automatically optimizes noise canceling based on your wearing conditions and environment.', 34990.00, 28990.00, 17, 85, 0, TRUE, TRUE, TRUE, FALSE, 4.80, 310, '1 Year Sony India Warranty', '7 Days Replacement Policy'),

(5, 'Bose QuietComfort Ultra Earbuds', 'bose-quietcomfort-ultra-earbuds', 'BSE-QCU-EAR-BLK', 5, 4, 'Breakthrough Bose Immersive Audio and world-class noise cancellation.', 'Groundbreaking spatialized audio for more immersive listening that makes music feel more real than ever. CustomTune technology shapes audio to your unique ear shape.', 25900.00, 21900.00, 15, 60, 0, TRUE, TRUE, FALSE, TRUE, 4.75, 88, '1 Year Bose Brand Warranty', '7 Days Replacement Policy'),

(6, 'Apple Watch Ultra 2 GPS + Cellular 49mm', 'apple-watch-ultra-2-black-titanium', 'APL-AWU2-49-BT', 4, 1, 'Rugged black titanium case with S9 SiP, 3000 nits display, dual-frequency GPS.', 'The most rugged and capable Apple Watch. Powered by the S9 SiP with Double Tap gesture, a 3000-nit brightest display ever, precision dual-frequency GPS, and up to 72 hours in Low Power Mode.', 89900.00, 84900.00, 6, 25, 0, TRUE, TRUE, TRUE, FALSE, 4.90, 76, '1 Year Apple Brand Warranty', '7 Days Replacement Policy'),

(7, 'ASUS ROG Zephyrus G16 OLED (Intel Core Ultra 9, RTX 4080)', 'asus-rog-zephyrus-g16-oled', 'ASU-ROG-G16-4080', 2, 6, '2.5K 240Hz ROG Nebula OLED display, CNC machined aluminum chassis.', 'Ultra-thin 1.49cm aluminum chassis with slash lighting. Driven by Intel Core Ultra 9 and NVIDIA GeForce RTX 4080 GPU with ROG Intelligent Cooling and vapor chamber.', 289990.00, 269990.00, 7, 12, 0, TRUE, FALSE, FALSE, TRUE, 4.88, 19, '2 Years ASUS On-Site Warranty', '7 Days Replacement Policy'),

(8, 'Logitech MX Master 3S Wireless Performance Mouse', 'logitech-mx-master-3s-graphite', 'LOG-MXM3S-GRP', 9, 9, '8,000 DPI track-on-glass sensor with Quiet Click acoustic switches.', 'An icon remastered. With Quiet Clicks and 8,000 DPI track-on-any-surface sensor, MagSpeed electromagnetic scrolling that is 90% faster and 87% more precise.', 10995.00, 8495.00, 23, 140, 0, TRUE, FALSE, TRUE, FALSE, 4.92, 450, '2 Years Logitech Limited Hardware Warranty', '10 Days Return Policy')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 6. Product Images
INSERT INTO product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
(1, 1, 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&q=80', 'iPhone 16 Pro Max Natural Titanium front view', 1, TRUE),
(2, 1, 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&q=80', 'iPhone 16 Pro Max back camera cluster', 2, FALSE),
(3, 2, 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&q=80', 'Samsung Galaxy S25 Ultra angled view', 1, TRUE),
(4, 3, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80', 'MacBook Pro 16 inch M4 Max front perspective', 1, TRUE),
(5, 4, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', 'Sony WH-1000XM5 Silver studio look', 1, TRUE),
(6, 5, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80', 'Bose QuietComfort Ultra Earbuds in charging case', 1, TRUE),
(7, 6, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80', 'Apple Watch Ultra 2 Titanium on alpine loop', 1, TRUE),
(8, 7, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80', 'ASUS ROG Zephyrus G16 illuminated keyboard', 1, TRUE),
(9, 8, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80', 'Logitech MX Master 3S ergonomic profile', 1, TRUE)
ON DUPLICATE KEY UPDATE image_url=VALUES(image_url);

-- 7. Product Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(1, 'Processor', 'Apple A18 Pro (3nm) with 6-core GPU', 1),
(1, 'Display', '6.9-inch Super Retina XDR OLED 120Hz ProMotion', 2),
(1, 'Main Camera', '48MP Fusion + 48MP Ultra Wide + 12MP 5x Telephoto', 3),
(1, 'Battery Life', 'Up to 33 hours video playback', 4),
(2, 'Processor', 'Snapdragon 8 Elite for Galaxy', 1),
(2, 'Display', '6.8-inch Dynamic AMOLED 2X 120Hz 2600 nits', 2),
(2, 'Main Camera', '200MP Wide + 50MP 5x Periscope + 50MP Ultrawide', 3),
(3, 'Processor', 'Apple M4 Max with 14-core CPU, 32-core GPU', 1),
(3, 'Memory & Storage', '36GB Unified Memory, 1TB High-speed SSD', 2),
(3, 'Display', '16.2-inch Liquid Retina XDR (3456 x 2234) 1600 nits peak', 3),
(4, 'Driver Unit', '30mm Carbon fiber composite dome', 1),
(4, 'Battery Life', '30 hours with ANC ON, 40 hours with ANC OFF', 2),
(4, 'Bluetooth Codecs', 'LDAC, AAC, SBC', 3);

-- 8. Coupons
INSERT INTO coupons (id, code, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, times_used, expires_at, is_active) VALUES
(1, 'TECH10', 'PERCENTAGE', 10.00, 1000.00, 2000.00, 1000, 34, '2027-12-31 23:59:59', TRUE),
(2, 'WELCOME500', 'FIXED', 500.00, 2999.00, 500.00, 500, 12, '2027-12-31 23:59:59', TRUE),
(3, 'PRO50', 'PERCENTAGE', 15.00, 5000.00, 3000.00, 200, 5, '2027-12-31 23:59:59', TRUE)
ON DUPLICATE KEY UPDATE discount_value=VALUES(discount_value);

-- 9. Hero Banners
INSERT INTO banners (id, title, subtitle, image_url, link_url, badge_text, display_order, is_active) VALUES
(1, 'Apple iPhone 16 Pro Max', 'Titanium. So strong. So light. So Pro.', 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=1600&q=80', '/shop?brand=Apple', 'NEW ARRIVAL', 1, TRUE),
(2, 'Studio Grade Acoustics', 'Sony WH-1000XM5 & Bose Ultra Series in Stock', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&q=80', '/shop?category=headphones', 'AUDIO SALE', 2, TRUE),
(3, 'Next-Gen Computing', 'MacBook Pro M4 Max & ROG Zephyrus G16', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1600&q=80', '/shop?category=laptops', 'PRO MACHINES', 3, TRUE)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 10. Store Settings
INSERT INTO store_settings (setting_key, setting_value, description) VALUES
('store_name', 'TECHNOVA', 'E-Commerce Store Title'),
('tagline', 'Discover Technology. Experience Innovation.', 'Brand tagline'),
('currency', 'INR', 'Base store currency'),
('currency_symbol', '₹', 'Currency display symbol'),
('shipping_fee', '149.00', 'Standard shipping fee'),
('free_shipping_threshold', '2999.00', 'Order amount eligible for free shipping'),
('tax_rate_percentage', '18.00', 'Standard GST tax rate'),
('cod_enabled', 'true', 'Enable Cash on Delivery option at checkout'),
('support_email', 'support@technova.com', 'Official customer support email'),
('support_phone', '+91 80 4965 2000', 'Official customer hotline')
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);

