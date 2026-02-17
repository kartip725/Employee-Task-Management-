#!/bin/bash

# Quick Database Import Script
# Usage: ./quick_import.sh

echo "=================================="
echo "Database Import Script"
echo "=================================="
echo ""

# Prompt for MySQL credentials
read -p "MySQL Host [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "MySQL User [root]: " DB_USER
DB_USER=${DB_USER:-root}

read -sp "MySQL Password: " DB_PASSWORD
echo ""

read -p "Database Name [task_management_db]: " DB_NAME
DB_NAME=${DB_NAME:-task_management_db}

echo ""
echo "Importing database..."
echo ""

# Import the SQL file
mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASSWORD" < schema_with_data.sql

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database imported successfully!"
    echo ""
    echo "Default Login Credentials:"
    echo "=========================="
    echo "Admin:"
    echo "  Email: admin@example.com"
    echo "  Password: admin123"
    echo ""
    echo "Manager:"
    echo "  Email: manager@example.com"
    echo "  Password: password123"
    echo ""
    echo "Employee:"
    echo "  Email: employee@example.com"
    echo "  Password: password123"
    echo ""
    echo "Next steps:"
    echo "1. Update backend/.env with your database credentials"
    echo "2. Run: cd backend && npm install && npm start"
    echo "3. Update frontend services to use API (USE_LOCAL_STORAGE = false)"
    echo "4. Run: cd frontend && npm start"
    echo ""
else
    echo ""
    echo "❌ Database import failed!"
    echo "Please check your MySQL credentials and try again."
    echo ""
fi
