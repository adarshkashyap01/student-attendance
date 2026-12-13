-- ============================================================
-- STUDENT ATTENDANCE MANAGEMENT SYSTEM
-- Seed Data File (MySQL)
-- All default passwords are: Password@123
-- ============================================================

USE student_attendance_db;

-- 1. Seed Academic Sessions
INSERT INTO academic_sessions (id, session_name, start_date, end_date, is_current) VALUES
(1, '2025-2026', '2025-08-01', '2026-06-30', 1);

-- 2. Seed Courses
INSERT INTO courses (id, course_code, course_name, department, duration_years, description, status) VALUES
(1, 'BCA', 'Bachelor of Computer Applications', 'Computer Science & IT', 3, 'Undergraduate 3-year degree program focusing on software development and computer applications.', 'Active'),
(2, 'MCA', 'Master of Computer Applications', 'Computer Science & IT', 2, 'Postgraduate 2-year degree program for advanced software engineering.', 'Active');

-- 3. Seed Sections
INSERT INTO sections (id, course_id, semester, section_name, academic_session_id) VALUES
(1, 1, 6, 'A', 1),
(2, 1, 6, 'B', 1),
(3, 1, 4, 'A', 1);

-- 4. Seed Users (Admin, 3 Faculty, 30 Students)
-- Passwords: Password@123 (bcrypt hash: $2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2)
-- Standard BCrypt Hash for 'Password@123': $2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2

INSERT INTO users (id, username, email, password, role, status) VALUES
-- Admin
(1, 'admin', 'admin@college.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'ADMIN', 'Active'),
-- Faculty Users
(2, 'dr_sharma', 'dr.sharma@college.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'FACULTY', 'Active'),
(3, 'prof_verma', 'prof.verma@college.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'FACULTY', 'Active'),
(4, 'er_singh', 'er.singh@college.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'FACULTY', 'Active'),
-- 10 Sample Student Users (Expandable to 30)
(5, 'bca001', 'bca001@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(6, 'bca002', 'bca002@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(7, 'bca003', 'bca003@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(8, 'bca004', 'bca004@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(9, 'bca005', 'bca005@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(10, 'bca006', 'bca006@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(11, 'bca007', 'bca007@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(12, 'bca008', 'bca008@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(13, 'bca009', 'bca009@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active'),
(14, 'bca010', 'bca010@student.edu', '$2a$10$.vmayHlow2evcMa0SEy1mOyiCkOs8/DqfdlZpbV8Nw3G3PsIu2ch2', 'STUDENT', 'Active');

-- 5. Seed Faculty
INSERT INTO faculty (id, user_id, employee_id, name, email, phone, department, designation, status) VALUES
(1, 2, 'EMP-101', 'Dr. Rajesh Sharma', 'dr.sharma@college.edu', '9876543210', 'Computer Science & IT', 'Professor & HOD', 'Active'),
(2, 3, 'EMP-102', 'Prof. Sunita Verma', 'prof.verma@college.edu', '9876543211', 'Computer Science & IT', 'Associate Professor', 'Active'),
(3, 4, 'EMP-103', 'Er. Amit Singh', 'er.singh@college.edu', '9876543212', 'Computer Science & IT', 'Assistant Professor', 'Active');

-- 6. Seed Subjects
INSERT INTO subjects (id, subject_code, subject_name, course_id, semester, credits, status) VALUES
(1, 'BCA-601', 'Python Programming', 1, 6, 4, 'Active'),
(2, 'BCA-602', 'Web Technologies (React & Node)', 1, 6, 4, 'Active'),
(3, 'BCA-603', 'Data Mining & Warehousing', 1, 6, 4, 'Active'),
(4, 'BCA-604', 'Software Engineering & Project Management', 1, 6, 4, 'Active'),
(5, 'BCA-605', 'Major Project', 1, 6, 6, 'Active');

-- 7. Seed Faculty Subject Assignments
INSERT INTO faculty_subjects (id, faculty_id, subject_id, section_id, academic_session_id) VALUES
(1, 1, 1, 1, 1), -- Dr. Sharma teaches Python Programming to BCA Sem 6 Sec A
(2, 2, 2, 1, 1), -- Prof. Verma teaches Web Tech to BCA Sem 6 Sec A
(3, 3, 3, 1, 1), -- Er. Singh teaches Data Mining to BCA Sem 6 Sec A
(4, 1, 4, 1, 1), -- Dr. Sharma teaches Software Eng to BCA Sem 6 Sec A
(5, 2, 5, 1, 1); -- Prof. Verma guides Major Project for BCA Sem 6 Sec A

-- 8. Seed Students (BCA Sem 6 Sec A)
INSERT INTO students (id, user_id, roll_number, name, father_name, mother_name, gender, dob, email, phone, address, course_id, semester, section_id, admission_year, status) VALUES
(1, 5, '2023BCA001', 'Aarav Kumar', 'Sanjay Kumar', 'Meena Kumar', 'Male', '2003-05-14', 'bca001@student.edu', '9123456701', '12 Park Street, City', 1, 6, 1, 2023, 'Active'),
(2, 6, '2023BCA002', 'Ananya Sharma', 'Ramesh Sharma', 'Sunita Sharma', 'Female', '2003-08-21', 'bca002@student.edu', '9123456702', '45 Gandhi Nagar, City', 1, 6, 1, 2023, 'Active'),
(3, 7, '2023BCA003', 'Rohan Gupta', 'Vijay Gupta', 'Kiran Gupta', 'Male', '2003-03-11', 'bca003@student.edu', '9123456703', '89 Station Road, City', 1, 6, 1, 2023, 'Active'),
(4, 8, '2023BCA004', 'Priya Verma', 'Alok Verma', 'Anita Verma', 'Female', '2003-11-30', 'bca004@student.edu', '9123456704', '23 Civil Lines, City', 1, 6, 1, 2023, 'Active'),
(5, 9, '2023BCA005', 'Vikram Malhotra', 'Pankaj Malhotra', 'Sarita Malhotra', 'Male', '2003-01-19', 'bca005@student.edu', '9123456705', '67 Lake View, City', 1, 6, 1, 2023, 'Active'),
(6, 10, '2023BCA006', 'Neha Joshi', 'Deepak Joshi', 'Pooja Joshi', 'Female', '2003-07-04', 'bca006@student.edu', '9123456706', '12 Mall Road, City', 1, 6, 1, 2023, 'Active'),
(7, 11, '2023BCA007', 'Kunal Singh', 'Mahesh Singh', 'Geeta Singh', 'Male', '2003-09-17', 'bca007@student.edu', '9123456707', '34 MG Road, City', 1, 6, 1, 2023, 'Active'),
(8, 12, '2023BCA008', 'Sneha Patel', 'Suresh Patel', 'Rekha Patel', 'Female', '2003-12-05', 'bca008@student.edu', '9123456708', '78 Nehru Street, City', 1, 6, 1, 2023, 'Active'),
(9, 13, '2023BCA009', 'Aditya Roy', 'Subhash Roy', 'Maya Roy', 'Male', '2003-04-25', 'bca009@student.edu', '9123456709', '90 Sector 4, City', 1, 6, 1, 2023, 'Active'),
(10, 14, '2023BCA010', 'Ishita Banerji', 'Arup Banerji', 'Chitra Banerji', 'Female', '2003-06-18', 'bca010@student.edu', '9123456710', '56 College Square, City', 1, 6, 1, 2023, 'Active');

-- 9. Seed Sample Attendance Records for Python Programming (Subject 1) & Web Tech (Subject 2)
-- Dates: 2026-09-01 to 2026-09-10
INSERT INTO attendance (student_id, subject_id, faculty_id, section_id, academic_session_id, date, status) VALUES
-- Student 1 (Aarav) - High Attendance (90%)
(1, 1, 1, 1, 1, '2026-09-01', 'Present'),
(1, 1, 1, 1, 1, '2026-09-02', 'Present'),
(1, 1, 1, 1, 1, '2026-09-03', 'Present'),
(1, 1, 1, 1, 1, '2026-09-04', 'Present'),
(1, 1, 1, 1, 1, '2026-09-05', 'Present'),
(1, 1, 1, 1, 1, '2026-09-08', 'Present'),
(1, 1, 1, 1, 1, '2026-09-09', 'Present'),
(1, 1, 1, 1, 1, '2026-09-10', 'Present'),
(1, 1, 1, 1, 1, '2026-09-11', 'Present'),
(1, 1, 1, 1, 1, '2026-09-12', 'Absent'),

-- Student 3 (Rohan) - Low Attendance (60% - triggers warning < 75%)
(3, 1, 1, 1, 1, '2026-09-01', 'Present'),
(3, 1, 1, 1, 1, '2026-09-02', 'Absent'),
(3, 1, 1, 1, 1, '2026-09-03', 'Absent'),
(3, 1, 1, 1, 1, '2026-09-04', 'Present'),
(3, 1, 1, 1, 1, '2026-09-05', 'Absent'),
(3, 1, 1, 1, 1, '2026-09-08', 'Present'),
(3, 1, 1, 1, 1, '2026-09-09', 'Absent'),
(3, 1, 1, 1, 1, '2026-09-10', 'Present'),
(3, 1, 1, 1, 1, '2026-09-11', 'Present'),
(3, 1, 1, 1, 1, '2026-09-12', 'Present'),

-- Student 5 (Vikram) - Low Attendance (50% - triggers warning)
(5, 1, 1, 1, 1, '2026-09-01', 'Absent'),
(5, 1, 1, 1, 1, '2026-09-02', 'Absent'),
(5, 1, 1, 1, 1, '2026-09-03', 'Present'),
(5, 1, 1, 1, 1, '2026-09-04', 'Present'),
(5, 1, 1, 1, 1, '2026-09-05', 'Absent'),
(5, 1, 1, 1, 1, '2026-09-08', 'Present'),
(5, 1, 1, 1, 1, '2026-09-09', 'Absent'),
(5, 1, 1, 1, 1, '2026-09-10', 'Present'),
(5, 1, 1, 1, 1, '2026-09-11', 'Absent'),
(5, 1, 1, 1, 1, '2026-09-12', 'Present');
