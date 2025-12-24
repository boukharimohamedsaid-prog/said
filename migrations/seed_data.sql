-- Sample seed data for Phone Accessories E-Commerce
-- This file contains sample data for testing and development

-- Insert sample categories
INSERT INTO categories (name, description, slug) VALUES
('Cases', 'Protective cases for all phone models', 'cases'),
('Screen Protectors', 'Tempered glass and film screen protectors', 'screen-protectors'),
('Chargers', 'Fast chargers and wireless charging pads', 'chargers'),
('Cables', 'USB cables and adapters', 'cables'),
('Headphones', 'Wired and wireless headphones', 'headphones'),
('Power Banks', 'Portable battery packs', 'power-banks'),
('Car Accessories', 'Phone mounts and car chargers', 'car-accessories'),
('Stands', 'Phone stands and holders', 'stands');

-- Insert sample products
INSERT INTO products (category_id, name, description, price, cost, stock_quantity, image_url, sku) VALUES
-- Cases
(1, 'Slim Clear Case', 'Ultra-thin transparent case with scratch resistance', 19.99, 8.00, 150, 'https://example.com/slim-clear-case.jpg', 'CASE-001'),
(1, 'Rugged Armor Case', 'Military-grade protection with reinforced corners', 34.99, 15.00, 100, 'https://example.com/rugged-case.jpg', 'CASE-002'),
(1, 'Leather Wallet Case', 'Premium leather case with card slots', 39.99, 18.00, 75, 'https://example.com/leather-wallet.jpg', 'CASE-003'),
(1, 'Silicone Case', 'Soft silicone case in various colors', 24.99, 10.00, 200, 'https://example.com/silicone-case.jpg', 'CASE-004'),

-- Screen Protectors
(2, 'Tempered Glass Screen Protector', '9H hardness tempered glass with easy installation', 12.99, 4.00, 300, 'https://example.com/tempered-glass.jpg', 'SCREEN-001'),
(2, 'Privacy Screen Protector', 'Anti-spy tempered glass protector', 19.99, 7.00, 150, 'https://example.com/privacy-screen.jpg', 'SCREEN-002'),
(2, 'Anti-Glare Screen Protector', 'Matte finish screen protector', 14.99, 5.00, 200, 'https://example.com/anti-glare.jpg', 'SCREEN-003'),

-- Chargers
(3, 'Fast Charger 20W', 'USB-C fast charging adapter', 24.99, 10.00, 180, 'https://example.com/fast-charger.jpg', 'CHRG-001'),
(3, 'Wireless Charging Pad', '15W Qi-certified wireless charger', 29.99, 12.00, 120, 'https://example.com/wireless-pad.jpg', 'CHRG-002'),
(3, 'Car Charger Dual USB', 'Fast charging car adapter with 2 ports', 19.99, 8.00, 150, 'https://example.com/car-charger.jpg', 'CHRG-003'),

-- Cables
(4, 'USB-C to USB-C Cable 6ft', 'Fast charging cable with braided nylon', 15.99, 6.00, 250, 'https://example.com/usbc-cable.jpg', 'CABLE-001'),
(4, 'Lightning Cable 3-Pack', 'MFi certified lightning cables', 24.99, 10.00, 200, 'https://example.com/lightning-cable.jpg', 'CABLE-002'),
(4, 'USB-C to Lightning Cable', 'Fast charging cable for iPhone', 19.99, 8.00, 180, 'https://example.com/usbc-lightning.jpg', 'CABLE-003'),

-- Headphones
(5, 'Wireless Earbuds Pro', 'Active noise cancellation earbuds', 89.99, 40.00, 80, 'https://example.com/earbuds-pro.jpg', 'HEAD-001'),
(5, 'Wired Earphones', 'High-quality wired earphones with mic', 29.99, 12.00, 150, 'https://example.com/wired-earphones.jpg', 'HEAD-002'),
(5, 'Over-Ear Headphones', 'Bluetooth headphones with 40-hour battery', 79.99, 35.00, 60, 'https://example.com/over-ear.jpg', 'HEAD-003'),

-- Power Banks
(6, 'Power Bank 10000mAh', 'Compact portable charger', 34.99, 15.00, 100, 'https://example.com/powerbank-10k.jpg', 'POWER-001'),
(6, 'Power Bank 20000mAh', 'High-capacity fast charging power bank', 49.99, 22.00, 75, 'https://example.com/powerbank-20k.jpg', 'POWER-002'),
(6, 'Solar Power Bank', 'Eco-friendly solar charging power bank', 44.99, 20.00, 50, 'https://example.com/solar-powerbank.jpg', 'POWER-003'),

-- Car Accessories
(7, 'Magnetic Car Mount', 'Strong magnetic phone holder for car', 19.99, 8.00, 120, 'https://example.com/car-mount.jpg', 'CAR-001'),
(7, 'Air Vent Phone Holder', 'Universal phone mount for car vents', 14.99, 6.00, 150, 'https://example.com/vent-holder.jpg', 'CAR-002'),

-- Stands
(8, 'Adjustable Desktop Stand', 'Aluminum phone stand for desk', 24.99, 10.00, 100, 'https://example.com/desktop-stand.jpg', 'STAND-001'),
(8, 'Folding Travel Stand', 'Compact foldable phone stand', 12.99, 5.00, 150, 'https://example.com/folding-stand.jpg', 'STAND-002');

-- Insert a sample admin user (password: admin123)
-- Password hash for 'admin123' using bcrypt
INSERT INTO users (name, email, password_hash, role, phone, address, city, postal_code) VALUES
('Admin User', 'admin@phoneaccessories.com', '$2a$10$rZJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HE', 'admin', '+1234567890', '123 Admin Street', 'New York', '10001');

-- Insert a sample regular user (password: user123)
INSERT INTO users (name, email, password_hash, role, phone, address, city, postal_code) VALUES
('John Doe', 'john@example.com', '$2a$10$rZJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HEqLhLJ8HE', 'user', '+1987654321', '456 User Avenue', 'Los Angeles', '90001');

-- Note: The password hashes above are examples. 
-- In production, generate proper bcrypt hashes using the API register endpoint or a bcrypt tool.
