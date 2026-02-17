# Database Import Instructions

## Method 1: Using MySQL Command Line

### Step 1: Open MySQL Command Line
```bash
mysql -u root -p
```

### Step 2: Import the SQL file
```sql
source /path/to/backend/database/schema_with_data.sql
```

Or in one command:
```bash
mysql -u root -p < backend/database/schema_with_data.sql
```

## Method 2: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your MySQL server
3. Go to **Server** → **Data Import**
4. Select **Import from Self-Contained File**
5. Browse and select `schema_with_data.sql`
6. Click **Start Import**

## Method 3: Using phpMyAdmin

1. Open phpMyAdmin in your browser
2. Click on **Import** tab
3. Click **Choose File** and select `schema_with_data.sql`
4. Click **Go** at the bottom

## Method 4: Using Command Line (Windows)

```cmd
cd C:\Program Files\MySQL\MySQL Server 8.0\bin
mysql -u root -p < C:\path\to\backend\database\schema_with_data.sql
```

## Method 5: Using Node.js Script

We've also provided a Node.js initialization script:

```bash
cd backend
npm install
npm run init-db
```

## Verify Import

After importing, verify the database:

```sql
USE task_management_db;

-- Check tables
SHOW TABLES;

-- Check users
SELECT COUNT(*) FROM users;

-- Check projects
SELECT COUNT(*) FROM projects;

-- Check tasks
SELECT COUNT(*) FROM tasks;
```

## Expected Results

After successful import, you should have:

- ✅ **10 Users** (1 admin, 2 managers, 7 employees)
- ✅ **7 Departments**
- ✅ **6 Projects**
- ✅ **12 Project Members**
- ✅ **15 Tasks**
- ✅ **12 Notifications**
- ✅ **15 Activity Logs**

## Default Login Credentials

### Admin Account
- **Email:** admin@example.com
- **Password:** admin123

### Manager Accounts
- **Email:** manager@example.com
- **Password:** password123

- **Email:** emily.davis@example.com
- **Password:** password123

- **Email:** david.lee@example.com
- **Password:** password123

### Employee Accounts
- **Email:** employee@example.com
- **Password:** password123

All other users have password: **password123**

## Troubleshooting

### Error: Database already exists
```sql
DROP DATABASE IF EXISTS task_management_db;
```
Then re-import the file.

### Error: Access denied
Make sure you have proper MySQL privileges:
```sql
GRANT ALL PRIVILEGES ON task_management_db.* TO 'your_user'@'localhost';
FLUSH PRIVILEGES;
```

### Error: Foreign key constraint fails
The SQL file drops tables in the correct order. If you still get errors:
```sql
SET FOREIGN_KEY_CHECKS = 0;
-- Run your import
SET FOREIGN_KEY_CHECKS = 1;
```

## Next Steps

After importing the database:

1. **Update Backend .env file:**
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_management_db
DB_PORT=3306
```

2. **Start the backend server:**
```bash
cd backend
npm install
npm start
```

3. **Update Frontend configuration:**
```javascript
// In frontend service files, set:
const USE_LOCAL_STORAGE = false;
```

4. **Update Frontend .env:**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

5. **Start the frontend:**
```bash
cd frontend
npm start
```

## Database Structure

```
task_management_db
├── users (10 records)
├── departments (7 records)
├── projects (6 records)
├── project_members (12 records)
├── tasks (15 records)
├── notifications (12 records)
└── activity_logs (15 records)
```

## Sample Queries

### Get all active employees
```sql
SELECT name, email, role, department 
FROM users 
WHERE status = 'active' 
ORDER BY role, name;
```

### Get projects with their managers
```sql
SELECT p.name as project, u.name as manager, p.status, p.progress
FROM projects p
LEFT JOIN users u ON p.manager_id = u.id
ORDER BY p.status, p.name;
```

### Get tasks by employee
```sql
SELECT t.title, t.status, t.priority, p.name as project
FROM tasks t
LEFT JOIN projects p ON t.project_id = p.id
WHERE t.assigned_to = 3
ORDER BY t.priority DESC, t.end_date;
```

### Get unread notifications
```sql
SELECT u.name, n.title, n.message, n.created_at
FROM notifications n
JOIN users u ON n.user_id = u.id
WHERE n.is_read = FALSE
ORDER BY n.created_at DESC;
```

## Support

If you encounter any issues:
1. Check MySQL error logs
2. Verify MySQL version (5.7+ required)
3. Ensure proper file permissions
4. Check database user privileges

---

**Database Ready!** 🎉

You can now start the backend server and connect your frontend application.
