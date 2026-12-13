# USER MANUAL
## STUDENT ATTENDANCE MANAGEMENT SYSTEM

---

### 1. SYSTEM LOGIN & ROLE CREDENTIALS
Access the portal at `http://localhost:3000/login`.

**Demo Credentials**:
- **Administrator**: Email `admin@college.edu` | Password `Password@123`
- **Faculty Member**: Email `dr.sharma@college.edu` | Password `Password@123`
- **Student**: Email `bca001@student.edu` | Password `Password@123`

---

### 2. ADMINISTRATOR GUIDE
1. **Login**: Sign in with Admin credentials.
2. **Dashboard Overview**: Inspect total student counts, faculty counts, average attendance percentages, and low attendance alert totals.
3. **Student Management**:
   - Navigate to **Students** from sidebar.
   - Click **Add New Student** to register a student (auto-creates student login account).
   - Use search and dropdown filters to find students by course/semester.
   - Click **Export CSV** to download student lists.
4. **Course & Subject Management**:
   - Add new courses (e.g. BCA, MCA) under **Courses**.
   - Add subject modules and assign faculty members under **Subjects**.
5. **Generate Reports**:
   - Go to **Reports**. Select Daily, Subject-wise, or Low Attendance report.
   - Click **Export Official PDF** to save printable reports.

---

### 3. FACULTY GUIDE
1. **Login**: Sign in with your assigned faculty email.
2. **View Assigned Subjects**: Review your assigned teaching load on the Faculty Dashboard.
3. **Marking Class Attendance**:
   - Click **Mark Attendance** from sidebar or dashboard.
   - Select Course, Semester, Section, Subject, and Lecture Date.
   - Click **Load Student Roster**.
   - Use **Mark All Present** / **Mark All Absent** quick toggles or toggle individual student statuses.
   - Click **Save Attendance Sheet** and confirm the dialog.
4. **Attendance History**: View and update previously submitted attendance logs.

---

### 4. STUDENT GUIDE
1. **Login**: Sign in with your student enrollment email.
2. **View Dashboard**: Check your overall attendance percentage wheel and summary metrics.
3. **Subject Breakdown**: Review your attendance percentage per subject module.
   - *Note*: If your percentage falls below 75%, a red warning banner will appear.
4. **Download Official PDF Report**: Click **Download Attendance PDF** to save your official attendance statement.
5. **Security**: Change your account password under **My Profile**.
