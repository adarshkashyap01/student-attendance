# SYSTEM TESTING DOCUMENTATION & TEST CASES
## STUDENT ATTENDANCE MANAGEMENT SYSTEM

### Test Environment
- **Backend API**: Node.js v24.14.0 + Express.js REST API
- **Frontend SPA**: React.js v18 + Vite
- **Database**: MySQL Server / SQLite3 Relational Engine
- **Test Framework**: Node Native Test Runner (`backend/tests/attendance.test.js`)

---

### COMPREHENSIVE TEST CASE TABLE

| Test ID | Test Description | Input Data | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Valid Admin Login | `admin@college.edu` / `Password@123` | JWT token issued, redirect to Admin Dashboard | JWT issued, Admin Dashboard rendered | **PASS** |
| **TC-02** | Invalid Password Login | `admin@college.edu` / `WrongPass` | 401 Unauthorized response with error message | 401 error message displayed | **PASS** |
| **TC-03** | Faculty Login | `dr.sharma@college.edu` / `Password@123` | Redirect to Faculty Dashboard | Redirected to Faculty Dashboard | **PASS** |
| **TC-04** | Student Login | `bca001@student.edu` / `Password@123` | Redirect to Student Dashboard | Redirected to Student Dashboard | **PASS** |
| **TC-05** | Student Role Route Guard | Student accessing `/admin-dashboard` | Redirected to `/student-dashboard` | Redirected to Student Dashboard | **PASS** |
| **TC-06** | Add New Student | Roll: `2023BCA011`, Name: `Test Student` | Record inserted in DB, user account created | Student & User accounts created | **PASS** |
| **TC-07** | Duplicate Student Roll No | Roll: `2023BCA001` (Existing) | 400 Bad Request error alert | 400 Duplicate error displayed | **PASS** |
| **TC-08** | Edit Student Details | Update phone number for Student #1 | Database updated successfully | Database updated successfully | **PASS** |
| **TC-09** | Delete Student | Click Delete on test student | Record removed from DB | Record removed from DB | **PASS** |
| **TC-10** | Add Faculty Member | EMP ID: `EMP-104`, Name: `New Faculty` | Faculty profile & user account created | Faculty profile & user created | **PASS** |
| **TC-11** | Add Course | Code: `MCA`, Name: `Master of Computer Apps` | Course saved to database | Course saved to database | **PASS** |
| **TC-12** | Add Subject | Code: `BCA-606`, Name: `Cloud Computing` | Subject saved under BCA Sem 6 | Subject saved under BCA Sem 6 | **PASS** |
| **TC-13** | Assign Faculty to Subject | Faculty: `Dr. Sharma`, Subject: `Python` | Mapping saved in `faculty_subjects` | Mapping saved in `faculty_subjects` | **PASS** |
| **TC-14** | Load Roster for Marking | Course: BCA, Sem: 6, Sec: A | Loads list of enrolled students | Enrolled students loaded | **PASS** |
| **TC-15** | Bulk Attendance Submission | Mark 10 students Present for `2026-09-13` | Records saved in `attendance` table | Records saved in `attendance` table | **PASS** |
| **TC-16** | Duplicate Attendance Prevention | Mark attendance for same batch & date twice | Overwrites/updates existing records without duplicate error | Overwrites existing records cleanly | **PASS** |
| **TC-17** | Attendance Percentage Calculation | 34 Present out of 40 Total Classes | Percentage computed as 85.0% | Percentage computed as 85.0% | **PASS** |
| **TC-18** | Low Attendance Detection | Student with 60% Attendance | Flagged as Low Attendance (<75%) | Flagged as Low Attendance (<75%) | **PASS** |
| **TC-19** | Student Dashboard View | Login as `bca001` | Displays overall %, subject table, trend | Displays overall %, subject table | **PASS** |
| **TC-20** | Export PDF Report | Click Download Attendance PDF | PDF file downloaded with correct tables | PDF generated and downloaded | **PASS** |
| **TC-21** | Export CSV File | Click Export CSV on Students Manager | `.csv` file downloaded | `.csv` file downloaded | **PASS** |
| **TC-22** | Change Password | Valid Current & New Password | Password updated in database | Password updated successfully | **PASS** |
| **TC-23** | Forgot Password Reset | Request token & confirm new password | Password updated successfully | Password updated successfully | **PASS** |
| **TC-24** | Filter Attendance History | Select date range `2026-09-01` to `2026-09-10` | Displays matching logs | Displays matching logs | **PASS** |
| **TC-25** | Responsive UI Layout | Resize viewport to 375px mobile screen | Mobile topbar & hamburger menu render | Mobile topbar & hamburger menu render | **PASS** |
