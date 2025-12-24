-- Additional performance indexes

-- Full-text search on products
ALTER TABLE products ADD FULLTEXT INDEX idx_product_search (name, description);

-- Composite indexes for common queries
CREATE INDEX idx_products_category_price ON products(category_id, price);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_orders_user_created ON orders(user_id, created_at DESC);
