@echo off
REM Quick Database Import Script for Windows
REM Usage: quick_import.bat

echo ==================================
echo Database Import Script
echo ==================================
echo.

REM Prompt for MySQL credentials
set /p DB_HOST="MySQL Host [localhost]: "
if "%DB_HOST%"=="" set DB_HOST=localhost

set /p DB_USER="MySQL User [root]: "
if "%DB_USER%"=="" set DB_USER=root

set /p DB_PASSWORD="MySQL Password: "

set /p DB_NAME="Database Name [task_management_db]: "
if "%DB_NAME%"=="" set DB_NAME=task_management_db

echo.
echo Importing database...
echo.

REM Import the SQL file
mysql -h %DB_HOST% -u %DB_USER% -p%DB_PASSWORD% < schema_with_data.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ Database imported successfully!
    echo.
    echo Default Login Credentials:
    echo ==========================
    echo Admin:
    echo   Email: admin@example.com
    echo   Password: admin123
    echo.
    echo Manager:
    echo   Email: manager@example.com
    echo   Password: password123
    echo.
    echo Employee:
    echo   Email: employee@example.com
    echo   Password: password123
    echo.
    echo Next steps:
    echo 1. Update backend\.env with your database credentials
    echo 2. Run: cd backend ^&^& npm install ^&^& npm start
    echo 3. Update frontend services to use API ^(USE_LOCAL_STORAGE = false^)
    echo 4. Run: cd frontend ^&^& npm start
    echo.
) else (
    echo.
    echo ❌ Database import failed!
    echo Please check your MySQL credentials and try again.
    echo.
)

pause
