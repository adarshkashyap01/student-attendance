# STUDENT ATTENDANCE MANAGEMENT SYSTEM
### BCA Major Project | Full-Stack Web Application

---

## 🌟 PROJECT OVERVIEW
The **Student Attendance Management System** is a complete, production-grade full-stack web application designed to digitize, simplify, and automate student lecture attendance tracking for colleges and universities.

Built with a **React.js** frontend, **Node.js / Express.js** REST API backend, and **MySQL** database (with an automatic zero-config **SQLite** fallback for instant local execution), the system replaces manual paper registers, automates percentage calculation math, enforces Role-Based Access Control (RBAC), flags low-attendance defaulters (<75%), and exports official PDF/CSV reports.

---

## 🚀 KEY FEATURES

### 🔐 1. Authentication & Role-Based Access Control (RBAC)
- **Role 1: Admin**: Full CRUD over Students, Faculty, Courses, Subjects, Sections, System Analytics, and PDF/CSV Reports.
- **Role 2: Faculty**: View assigned subjects & sections, mark daily attendance roster with quick toggles, edit past logs, view history.
- **Role 3: Student**: Transparent view of overall attendance %, subject-wise progress bars, low attendance warning alerts (<75%), and PDF report download.
- **JWT & Password Security**: Hashed passwords using `bcrypt.js`, protected API middleware routes, and session persistence.

### 📋 2. Attendance Management Engine (Main Module)
- Bulk marking interface for Section + Subject + Date.
- Quick action toggles: **Mark All Present**, **Mark All Absent**, and individual status selectors.
- Strict duplicate record prevention for the same student + subject + date.
- Confirmation dialogs and toast notifications.

### 📊 3. Attendance Calculation & Analytics
- Automated percentage calculation formula:
  $$\text{Attendance Percentage} = \left( \frac{\text{Present Classes}}{\text{Total Classes}} \right) \times 100$$
- Configurable low-attendance threshold (default **75%**).
- Interactive dashboard charts powered by **Recharts** (Subject Overview Bar Chart, Present vs. Absent Ratio Pie Chart).

### 📄 4. Professional Reports & Export Engine
- **Daily Attendance Report**
- **Subject-Wise Summary Report**
- **Low Attendance Defaulters Report**
- One-click **PDF Export** (via `jspdf` & `jspdf-autotable`) and **CSV Export** for administrative audits.

---

## 🛠️ RECOMMENDED TECHNOLOGY STACK

- **Frontend**: React.js (v18), Vite, Tailwind CSS, Lucide React Icons, Recharts, Axios, React Router v6, jsPDF
- **Backend**: Node.js, Express.js REST API, JSON Web Tokens (JWT), Bcrypt.js, CORS, Dotenv
- **Database**: MySQL Server 8.0+ (`mysql2` pooled connection) + Automated zero-config **SQLite** fallback (`sqlite3`)
- **Testing**: Node Native Test Runner

---

## 🔑 DEMO LOGIN CREDENTIALS

All pre-seeded demo accounts use default password: **`Password@123`**

| Role | Email / Username | Password | Dashboard Features |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@college.edu` | `Password@123` | Full CRUD, All Reports, System Metrics, Data Export |
| **Faculty** | `dr.sharma@college.edu` | `Password@123` | Assigned Subjects, Mark Attendance, Class History |
| **Student** | `bca001@student.edu` | `Password@123` | Personal Attendance %, Subject Breakdown, PDF Download |

---

## 📁 PROJECT FOLDER STRUCTURE

```
Student/
├── database/
│   ├── schema.sql             # MySQL DDL (Tables, Primary Keys, Foreign Keys, Indexes)
│   └── seed.sql               # MySQL Sample Data (Admin, 3 Faculty, 30 Students, Courses, Attendance)
├── backend/
│   ├── src/
│   │   ├── config/            # DB connection pool (MySQL & SQLite fallback)
│   │   ├── controllers/       # Auth, Dashboard, Student, Faculty, Course, Subject, Attendance, Reports
│   │   ├── middleware/        # JWT auth verification, RBAC authorization, Error handler
│   │   ├── routes/            # REST API endpoints
│   │   └── server.js          # Express app entry point
│   ├── tests/                 # Unit tests for attendance calculation math
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/        # Navbar, Sidebar, ProtectedRoute, StatsCard
│   │   ├── context/           # AuthContext
│   │   ├── pages/             # Login, ForgotPassword, AdminDashboard, FacultyDashboard, StudentDashboard,
│   │   │                      # StudentsManager, FacultyManager, CoursesManager, SubjectsManager,
│   │   │                      # MarkAttendance, AttendanceHistory, ReportsPage, LowAttendancePage, ProfilePage
│   │   ├── services/          # Axios API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── project-report-content.md # Complete BCA Major Project Academic Report (Ch 1-7)
│   ├── ERD.md                    # Entity Relationship Diagram & Mermaid specs
│   ├── DFD.md                    # Context, Level 0, Level 1 Data Flow Diagrams
│   ├── FLOWCHART.md              # System flowchart & attendance marking workflow
│   ├── PERT-CHART.md              # Project timeline & PERT network diagram
│   ├── DATA-DICTIONARY.md        # Complete database field data dictionary
│   ├── COST-BENEFIT.md           # Cost & Benefit Analysis matrix
│   ├── TESTING.md                # Test plan & 25 detailed test case table
│   └── USER-MANUAL.md            # Step-by-step user guide for all roles
├── .env.example
└── README.md
```

---

## ⚡ QUICK START & LOCAL SETUP INSTRUCTIONS

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MySQL** (Optional: system automatically uses SQLite file DB if MySQL is not running!)

---

### Step 1: Clone / Open Project Directory
```bash
cd "c:\Users\Lenovo\OneDrive\Desktop\Student"
```

---

### Step 2: Start Backend Server
```bash
cd backend
npm install
npm start
```
*The backend API server will start at `http://localhost:5000/api`.*

---

### Step 3: Start Frontend SPA (Open New Terminal Window)
```bash
cd frontend
npm install
npm run dev
```
*Open your browser and navigate to `http://localhost:3000`.*

---

### Step 4: Database Setup (For MySQL Production Users)
If you wish to run on a local MySQL server:
1. Open MySQL Command Line or MySQL Workbench.
2. Execute `database/schema.sql` to create database & tables.
3. Execute `database/seed.sql` to populate sample dataset.
4. Update `backend/.env`:
   ```env
   DB_TYPE=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASS=your_password
   DB_NAME=student_attendance_db
   ```

---

## 🧪 RUNNING AUTOMATED TESTS
Inside the `backend` directory, run:
```bash
npm test
```

---

## 🌐 API ENDPOINTS SUMMARY

- `POST /api/auth/login` - Authenticate user & return JWT token
- `GET /api/auth/me` - Retrieve current session user profile
- `GET /api/dashboard/admin` - Aggregated stats for Admin Dashboard
- `GET /api/dashboard/faculty` - Assigned classes & recent logs for Faculty Dashboard
- `GET /api/dashboard/student` - Subject breakdown & overall % for Student Dashboard
- `GET /api/students` - List students with search, filters & pagination
- `POST /api/students` - Register new student (Admin only)
- `GET /api/attendance/roster` - Load student roster for marking attendance
- `POST /api/attendance/mark` - Submit bulk attendance sheet (Faculty/Admin)
- `GET /api/attendance/history` - Filtered historical attendance logs
- `GET /api/reports/low-attendance` - Defaulter report below threshold (<75%)

---

## 🎓 BCA MAJOR PROJECT CREDITS
Developed as a BCA Final Year Major Project demonstrating full-stack software development, REST API design, database normalization, responsive UI design, and academic documentation.
