# Database Migrations

This directory contains SQL migration files for the phone accessories e-commerce platform.

## Running Migrations

To run all migrations in order:

```bash
mysql -u your_username -p your_database < 001_create_users.sql
mysql -u your_username -p your_database < 002_create_categories.sql
mysql -u your_username -p your_database < 003_create_products.sql
mysql -u your_username -p your_database < 004_create_cart.sql
mysql -u your_username -p your_database < 005_create_orders.sql
mysql -u your_username -p your_database < 006_create_order_items.sql
mysql -u your_username -p your_database < 007_create_payments.sql
mysql -u your_username -p your_database < 008_indexes.sql
```

Or run all at once:

```bash
cat migrations/*.sql | mysql -u your_username -p your_database
```

## Migration Order

1. **001_create_users.sql** - Creates users table with authentication fields
2. **002_create_categories.sql** - Creates product categories
3. **003_create_products.sql** - Creates products with foreign key to categories
4. **004_create_cart.sql** - Creates shopping cart
5. **005_create_orders.sql** - Creates orders table
6. **006_create_order_items.sql** - Creates order items (line items)
7. **007_create_payments.sql** - Creates payment records
8. **008_indexes.sql** - Adds additional performance indexes

## Database Schema

The database uses InnoDB engine with proper foreign key constraints and cascading deletes where appropriate.
