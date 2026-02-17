# Employee Task Management System - Backend API

Complete REST API built with Node.js, Express.js, and MySQL.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Installation

1. **Install Dependencies**
```bash
cd backend
npm install
```

2. **Configure Environment**
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_management_db
JWT_SECRET=your_secret_key
```

3. **Initialize Database**
```bash
npm run init-db
```

This will:
- Create the database
- Create all required tables
- Set up relationships
- Create default admin user
- Add default departments

4. **Start Server**
```bash
# Development
npm run dev

# Production
npm start
```

Server runs on `http://localhost:5000`

## 📊 Database Schema

### Tables Created Automatically:

1. **users** - User accounts (employees, managers, admins)
2. **departments** - Department information
3. **projects** - Project management
4. **project_members** - Project team assignments
5. **tasks** - Task management
6. **notifications** - User notifications
7. **activity_logs** - System activity tracking

### Relationships:
- Users → Tasks (one-to-many)
- Users → Projects (manager relationship)
- Projects → Tasks (one-to-many)
- Projects ↔ Users (many-to-many via project_members)
- Users → Notifications (one-to-many)
- Users → Activity Logs (one-to-many)

## 🔐 Default Credentials

**Admin Account:**
- Email: `admin@example.com`
- Password: `admin123`

## 📡 API Endpoints

### Authentication (`/api/auth`)
```
POST   /register          - Register new user
POST   /login             - Login user
GET    /me                - Get current user
POST   /forgot-password   - Request password reset
POST   /reset-password    - Reset password
```

### Employees (`/api/employees`)
```
GET    /                  - Get all employees (Admin, Manager)
POST   /                  - Create employee (Admin)
GET    /:id               - Get employee by ID
PUT    /:id               - Update employee
DELETE /:id               - Delete employee (Admin)
PUT    /:id/password      - Change password
```

### Tasks (`/api/tasks`)
```
GET    /                  - Get all tasks
POST   /                  - Create task
GET    /:id               - Get task by ID
PUT    /:id               - Update task
DELETE /:id               - Delete task
GET    /employee/:id      - Get tasks by employee
PUT    /:id/status        - Update task status
GET    /stats             - Get task statistics
```

### Projects (`/api/projects`)
```
GET    /                  - Get all projects
POST   /                  - Create project
GET    /:id               - Get project by ID
PUT    /:id               - Update project
DELETE /:id               - Delete project
GET    /manager/:id       - Get projects by manager
PUT    /:id/progress      - Update project progress
GET    /stats             - Get project statistics
POST   /:id/members       - Add team member
DELETE /:id/members/:userId - Remove team member
```

### Departments (`/api/departments`)
```
GET    /                  - Get all departments
POST   /                  - Create department (Admin)
GET    /:id               - Get department by ID
PUT    /:id               - Update department (Admin)
DELETE /:id               - Delete department (Admin)
```

### Notifications (`/api/notifications`)
```
GET    /                  - Get user notifications
GET    /unread            - Get unread notifications
PUT    /:id/read          - Mark as read
PUT    /read-all          - Mark all as read
DELETE /:id               - Delete notification
```

### Dashboard (`/api/dashboard`)
```
GET    /admin             - Admin dashboard stats
GET    /employee/:id      - Employee dashboard stats
GET    /manager/:id       - Manager dashboard stats
```

### Activity Logs (`/api/activity-logs`)
```
GET    /                  - Get all logs (Admin)
GET    /user/:id          - Get logs by user
GET    /type/:type        - Get logs by type
```

## 🔒 Authentication & Authorization

### JWT Token
All protected routes require JWT token in header:
```
Authorization: Bearer <token>
```

### Role-Based Access Control

**Admin:**
- Full system access
- Manage all users, tasks, projects
- View all reports and logs

**Manager:**
- Manage team members
- Create and assign tasks
- Manage projects
- View team reports

**Employee:**
- View assigned tasks
- Update task status
- View profile
- Receive notifications

## 📝 Request/Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

### Pagination Response
```json
{
  "success": true,
  "count": 10,
  "total": 100,
  "totalPages": 10,
  "currentPage": 1,
  "data": []
}
```

## 🛠️ Project Structure

```
backend/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── employeeController.js
│   ├── taskController.js
│   ├── projectController.js
│   ├── departmentController.js
│   ├── notificationController.js
│   ├── dashboardController.js
│   └── activityLogController.js
├── middleware/
│   ├── auth.js              # JWT authentication
│   ├── errorHandler.js      # Global error handler
│   └── validator.js         # Request validation
├── routes/
│   ├── authRoutes.js
│   ├── employeeRoutes.js
│   ├── taskRoutes.js
│   ├── projectRoutes.js
│   ├── departmentRoutes.js
│   ├── notificationRoutes.js
│   ├── dashboardRoutes.js
│   └── activityLogRoutes.js
├── scripts/
│   └── initDatabase.js      # Database initialization
├── uploads/                 # File uploads directory
├── .env.example
├── .gitignore
├── package.json
├── server.js                # Entry point
└── README.md
```

## 🔧 Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_management_db
DB_PORT=3306

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

## 📦 Dependencies

```json
{
  "express": "^4.18.2",
  "mysql2": "^3.6.5",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "dotenv": "^16.3.1",
  "cors": "^2.8.5",
  "express-validator": "^7.0.1",
  "multer": "^1.4.5-lts.1",
  "morgan": "^1.10.0"
}
```

## 🧪 Testing

Test the API using:
- Postman
- Thunder Client (VS Code)
- cURL
- Frontend application

### Example cURL Request:
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Get all tasks (with token)
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🚨 Error Handling

The API includes comprehensive error handling:
- Database errors
- Validation errors
- Authentication errors
- Authorization errors
- Not found errors
- Server errors

All errors return appropriate HTTP status codes and messages.

## 📈 Features

✅ Complete CRUD operations for all entities
✅ JWT-based authentication
✅ Role-based authorization
✅ Password hashing with bcrypt
✅ Input validation
✅ Pagination support
✅ Search and filtering
✅ Activity logging
✅ Notification system
✅ Dashboard statistics
✅ Relationship management
✅ Error handling
✅ CORS enabled
✅ Request logging

## 🔄 Connecting to Frontend

Update frontend `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Update frontend services to use API (set `USE_LOCAL_STORAGE = false`):
```javascript
// In each service file
const USE_LOCAL_STORAGE = false;
```

## 📝 Notes

- Database tables are created automatically on first run
- Default admin user is created during initialization
- All passwords are hashed using bcrypt
- JWT tokens expire after 7 days (configurable)
- Activity logs track all important actions
- Notifications are created for task assignments

## 🤝 Support

For issues or questions:
1. Check the error logs
2. Verify database connection
3. Ensure all environment variables are set
4. Check MySQL is running

## 📄 License

MIT License

---

**Backend Status:** ✅ Production Ready

**Database:** ✅ Auto-configured

**API:** ✅ Fully Functional
