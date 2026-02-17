# Employee Task Management System - Frontend

A fully responsive React.js frontend application for managing employee tasks with role-based access control.

## Features

- **Authentication Module**
  - Login with role-based routing (Admin/Manager/Employee)
  - Employee and Admin registration
  - JWT token-based authentication

- **Dashboard Module**
  - Admin Dashboard: Manage employees and tasks
  - Manager Dashboard: Manage team tasks
  - Employee Dashboard: View and update assigned tasks
  - Real-time statistics cards

- **Task Management**
  - Create, update, and delete tasks
  - Assign tasks to employees
  - Set priority levels (Low/Medium/High)
  - Track task status (Pending/In Progress/Completed)
  - Search and filter functionality
  - Pagination support

- **Profile Management**
  - View and update profile information
  - Change password

## Technology Stack

- React.js 18
- React Router DOM 6
- Bootstrap 5 & React Bootstrap
- Axios for API calls
- Context API for state management
- Bootstrap Icons

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Alert.js
│   │   ├── DashboardCard.js
│   │   ├── DashboardLayout.js
│   │   ├── DashboardLayout.css
│   │   ├── Navbar.js
│   │   └── TaskTable.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── pages/
│   │   ├── About.js
│   │   ├── AddTask.js
│   │   ├── AdminDashboard.js
│   │   ├── AdminRegister.js
│   │   ├── EmployeeDashboard.js
│   │   ├── LandingPage.js
│   │   ├── Login.js
│   │   ├── ManagerDashboard.js
│   │   ├── Profile.js
│   │   ├── Register.js
│   │   └── UpdateTask.js
│   ├── routes/
│   │   └── ProtectedRoute.js
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── employeeService.js
│   │   └── taskService.js
│   ├── App.js
│   ├── index.js
│   └── index.css
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update the API URL in `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Running the Application

Development mode:
```bash
npm start
```

Build for production:
```bash
npm run build
```

The application will run on `http://localhost:3000`

## API Integration

The frontend connects to the backend REST API using Axios. All API calls are centralized in the `services/` directory:

- `authService.js` - Authentication endpoints
- `employeeService.js` - Employee management endpoints
- `taskService.js` - Task management endpoints

## Features by Role

### Admin
- View all employees and tasks
- Add new employees
- Create, update, and delete tasks
- Assign tasks to employees
- View dashboard statistics

### Manager
- View team tasks
- Create and assign tasks
- Update and delete tasks
- Monitor team progress

### Employee
- View assigned tasks
- Update task status
- View task details
- Manage profile

## Protected Routes

Routes are protected based on user roles using the `ProtectedRoute` component. Unauthorized access redirects to the login page.

## Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop (1920px and above)
- Laptop (1024px - 1919px)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
