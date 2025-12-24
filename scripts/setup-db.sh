#!/bin/bash

# Database setup script for Phone Accessories E-Commerce

echo "========================================="
echo "Database Setup Script"
echo "========================================="
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "Error: .env.local file not found!"
    echo "Please copy .env.example to .env.local and configure your database settings."
    exit 1
fi

# Load environment variables
export $(grep -v '^#' .env.local | xargs)

# Check if required variables are set
if [ -z "$DATABASE_HOST" ] || [ -z "$DATABASE_USER" ] || [ -z "$DATABASE_NAME" ]; then
    echo "Error: Required database environment variables are not set!"
    echo "Please configure DATABASE_HOST, DATABASE_USER, DATABASE_PASSWORD, and DATABASE_NAME in .env.local"
    exit 1
fi

echo "Database configuration:"
echo "  Host: $DATABASE_HOST"
echo "  User: $DATABASE_USER"
echo "  Database: $DATABASE_NAME"
echo ""

# Ask for MySQL password
echo "Enter MySQL password for user $DATABASE_USER:"
read -s MYSQL_PASSWORD

# Test connection
echo ""
echo "Testing database connection..."
mysql -h"$DATABASE_HOST" -u"$DATABASE_USER" -p"$MYSQL_PASSWORD" -e "SELECT 1;" 2>/dev/null

if [ $? -ne 0 ]; then
    echo "Error: Failed to connect to MySQL. Please check your credentials."
    exit 1
fi

echo "Connection successful!"
echo ""

# Create database if it doesn't exist
echo "Creating database $DATABASE_NAME if it doesn't exist..."
mysql -h"$DATABASE_HOST" -u"$DATABASE_USER" -p"$MYSQL_PASSWORD" -e "CREATE DATABASE IF NOT EXISTS $DATABASE_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

if [ $? -ne 0 ]; then
    echo "Error: Failed to create database."
    exit 1
fi

echo "Database created successfully!"
echo ""

# Run migrations
echo "Running database migrations..."
cd migrations

for file in *.sql; do
    echo "  Running: $file"
    mysql -h"$DATABASE_HOST" -u"$DATABASE_USER" -p"$MYSQL_PASSWORD" "$DATABASE_NAME" < "$file"
    
    if [ $? -ne 0 ]; then
        echo "Error: Failed to run migration $file"
        exit 1
    fi
done

cd ..

echo ""
echo "========================================="
echo "Database setup completed successfully!"
echo "========================================="
echo ""
echo "You can now run: npm run dev"
echo ""
