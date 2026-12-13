const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

let dbType = process.env.DB_TYPE || 'sqlite';
let mysqlPool = null;
let sqliteDb = null;

async function initDatabase() {
  if (dbType === 'mysql') {
    try {
      mysqlPool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASS || '',
        database: process.env.DB_NAME || 'student_attendance_db',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      // Test MySQL connection
      const connection = await mysqlPool.getConnection();
      console.log('Connected successfully to MySQL Database!');
      connection.release();
      return;
    } catch (err) {
      console.warn('MySQL connection failed. Falling back to SQLite database for instant local execution:', err.message);
      dbType = 'sqlite';
    }
  }

  // SQLite Fallback / Default
  const dbPath = path.join(__dirname, '../../attendance.db');
  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Failed to open SQLite database:', err);
    } else {
      console.log(`Connected successfully to SQLite database at: ${dbPath}`);
    }
  });

  // Auto-create schema and seed for SQLite if needed
  await initSqliteSchemaAndSeed();
}

function query(sql, params = []) {
  if (dbType === 'mysql' && mysqlPool) {
    return mysqlPool.query(sql, params).then(([rows]) => rows);
  }

  return new Promise((resolve, reject) => {
    // Convert MySQL placeholder syntax (?) to SQLite if needed
    let formattedSql = sql;
    // Handle LIMIT offset syntax or standard queries
    sqliteDb.all(formattedSql, params, (err, rows) => {
      if (err) {
        // If it's a single insert/update/delete query
        if (err.message.includes('cannot execute') || sql.trim().startsWith('INSERT') || sql.trim().startsWith('UPDATE') || sql.trim().startsWith('DELETE')) {
          sqliteDb.run(formattedSql, params, function (runErr) {
            if (runErr) return reject(runErr);
            resolve({ insertId: this.lastID, affectedRows: this.changes });
          });
        } else {
          reject(err);
        }
      } else {
        resolve(rows);
      }
    });
  });
}

function execute(sql, params = []) {
  if (dbType === 'mysql' && mysqlPool) {
    return mysqlPool.execute(sql, params).then(([result]) => result);
  }

  return new Promise((resolve, reject) => {
    sqliteDb.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ insertId: this.lastID, affectedRows: this.changes });
    });
  });
}

async function initSqliteSchemaAndSeed() {
  return new Promise((resolve, reject) => {
    sqliteDb.serialize(async () => {
      // 1. Users Table
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'STUDENT',
        status TEXT DEFAULT 'Active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 2. Academic Sessions
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS academic_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_name TEXT NOT NULL UNIQUE,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        is_current INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 3. Courses
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        course_code TEXT NOT NULL UNIQUE,
        course_name TEXT NOT NULL,
        department TEXT NOT NULL,
        duration_years INTEGER DEFAULT 3,
        description TEXT,
        status TEXT DEFAULT 'Active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 4. Sections
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS sections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        course_id INTEGER NOT NULL,
        semester INTEGER NOT NULL,
        section_name TEXT NOT NULL,
        academic_session_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 5. Faculty
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS faculty (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        employee_id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        department TEXT NOT NULL,
        designation TEXT DEFAULT 'Assistant Professor',
        status TEXT DEFAULT 'Active',
        profile_photo TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 6. Students
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        roll_number TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        father_name TEXT,
        mother_name TEXT,
        gender TEXT NOT NULL,
        dob TEXT,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        address TEXT,
        course_id INTEGER NOT NULL,
        semester INTEGER DEFAULT 1,
        section_id INTEGER NOT NULL,
        admission_year INTEGER NOT NULL,
        status TEXT DEFAULT 'Active',
        profile_photo TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 7. Subjects
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_code TEXT NOT NULL UNIQUE,
        subject_name TEXT NOT NULL,
        course_id INTEGER NOT NULL,
        semester INTEGER NOT NULL,
        credits INTEGER DEFAULT 4,
        status TEXT DEFAULT 'Active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 8. Faculty Subjects
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS faculty_subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        faculty_id INTEGER NOT NULL,
        subject_id INTEGER NOT NULL,
        section_id INTEGER NOT NULL,
        academic_session_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 9. Attendance
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        subject_id INTEGER NOT NULL,
        faculty_id INTEGER NOT NULL,
        section_id INTEGER NOT NULL,
        academic_session_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Present',
        remarks TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 10. Password Resets
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS password_resets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        token TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Check if user table is seeded
      sqliteDb.get("SELECT COUNT(*) as count FROM users", async (err, row) => {
        if (err || row.count === 0) {
          console.log('Seeding initial default dataset into database...');
          await seedSqliteData();
        }
        resolve();
      });
    });
  });
}

async function seedSqliteData() {
  const hashedPassword = await bcrypt.hash('Password@123', 10);

  // Academic Sessions
  sqliteDb.run(`INSERT OR IGNORE INTO academic_sessions (id, session_name, start_date, end_date, is_current) VALUES (1, '2025-2026', '2025-08-01', '2026-06-30', 1)`);

  // Courses
  sqliteDb.run(`INSERT OR IGNORE INTO courses (id, course_code, course_name, department, duration_years, description, status) VALUES 
    (1, 'BCA', 'Bachelor of Computer Applications', 'Computer Science & IT', 3, 'Undergraduate 3-year degree program in software engineering.', 'Active'),
    (2, 'MCA', 'Master of Computer Applications', 'Computer Science & IT', 2, 'Postgraduate degree program.', 'Active')`);

  // Sections
  sqliteDb.run(`INSERT OR IGNORE INTO sections (id, course_id, semester, section_name, academic_session_id) VALUES 
    (1, 1, 6, 'A', 1),
    (2, 1, 6, 'B', 1),
    (3, 1, 4, 'A', 1)`);

  // Users
  sqliteDb.run(`INSERT OR IGNORE INTO users (id, username, email, password, role, status) VALUES
    (1, 'admin', 'admin@college.edu', '${hashedPassword}', 'ADMIN', 'Active'),
    (2, 'dr_sharma', 'dr.sharma@college.edu', '${hashedPassword}', 'FACULTY', 'Active'),
    (3, 'prof_verma', 'prof.verma@college.edu', '${hashedPassword}', 'FACULTY', 'Active'),
    (4, 'er_singh', 'er.singh@college.edu', '${hashedPassword}', 'FACULTY', 'Active')`);

  // Faculty
  sqliteDb.run(`INSERT OR IGNORE INTO faculty (id, user_id, employee_id, name, email, phone, department, designation, status) VALUES
    (1, 2, 'EMP-101', 'Dr. Rajesh Sharma', 'dr.sharma@college.edu', '9876543210', 'Computer Science & IT', 'Professor & HOD', 'Active'),
    (2, 3, 'EMP-102', 'Prof. Sunita Verma', 'prof.verma@college.edu', '9876543211', 'Computer Science & IT', 'Associate Professor', 'Active'),
    (3, 4, 'EMP-103', 'Er. Amit Singh', 'er.singh@college.edu', '9876543212', 'Computer Science & IT', 'Assistant Professor', 'Active')`);

  // Subjects
  sqliteDb.run(`INSERT OR IGNORE INTO subjects (id, subject_code, subject_name, course_id, semester, credits, status) VALUES
    (1, 'BCA-601', 'Python Programming', 1, 6, 4, 'Active'),
    (2, 'BCA-602', 'Web Technologies (React & Node)', 1, 6, 4, 'Active'),
    (3, 'BCA-603', 'Data Mining & Warehousing', 1, 6, 4, 'Active'),
    (4, 'BCA-604', 'Software Engineering', 1, 6, 4, 'Active'),
    (5, 'BCA-605', 'Major Project', 1, 6, 6, 'Active')`);

  // Faculty Subjects
  sqliteDb.run(`INSERT OR IGNORE INTO faculty_subjects (id, faculty_id, subject_id, section_id, academic_session_id) VALUES
    (1, 1, 1, 1, 1),
    (2, 2, 2, 1, 1),
    (3, 3, 3, 1, 1),
    (4, 1, 4, 1, 1),
    (5, 2, 5, 1, 1)`);

  // Students Seed
  const studentNames = [
    { roll: '2023BCA001', name: 'Aarav Kumar', email: 'bca001@student.edu', gender: 'Male', father: 'Sanjay Kumar' },
    { roll: '2023BCA002', name: 'Ananya Sharma', email: 'bca002@student.edu', gender: 'Female', father: 'Ramesh Sharma' },
    { roll: '2023BCA003', name: 'Rohan Gupta', email: 'bca003@student.edu', gender: 'Male', father: 'Vijay Gupta' },
    { roll: '2023BCA004', name: 'Priya Verma', email: 'bca004@student.edu', gender: 'Female', father: 'Alok Verma' },
    { roll: '2023BCA005', name: 'Vikram Malhotra', email: 'bca005@student.edu', gender: 'Male', father: 'Pankaj Malhotra' },
    { roll: '2023BCA006', name: 'Neha Joshi', email: 'bca006@student.edu', gender: 'Female', father: 'Deepak Joshi' },
    { roll: '2023BCA007', name: 'Kunal Singh', email: 'bca007@student.edu', gender: 'Male', father: 'Mahesh Singh' },
    { roll: '2023BCA008', name: 'Sneha Patel', email: 'bca008@student.edu', gender: 'Female', father: 'Suresh Patel' },
    { roll: '2023BCA009', name: 'Aditya Roy', email: 'bca009@student.edu', gender: 'Male', father: 'Subhash Roy' },
    { roll: '2023BCA010', name: 'Ishita Banerji', email: 'bca010@student.edu', gender: 'Female', father: 'Arup Banerji' }
  ];

  let userIdCounter = 5;
  let studentIdCounter = 1;

  for (const s of studentNames) {
    const uId = userIdCounter++;
    const stId = studentIdCounter++;
    const username = s.roll.toLowerCase();
    
    sqliteDb.run(`INSERT OR IGNORE INTO users (id, username, email, password, role, status) VALUES (${uId}, '${username}', '${s.email}', '${hashedPassword}', 'STUDENT', 'Active')`);
    sqliteDb.run(`INSERT OR IGNORE INTO students (id, user_id, roll_number, name, father_name, mother_name, gender, dob, email, phone, address, course_id, semester, section_id, admission_year, status) VALUES 
      (${stId}, ${uId}, '${s.roll}', '${s.name}', '${s.father}', 'Mother Name', '${s.gender}', '2003-05-15', '${s.email}', '9876543210', '123 Main Street', 1, 6, 1, 2023, 'Active')`);

    // Seed Attendance for dates 2026-09-01 to 2026-09-12 for Subject 1 (Python)
    const dates = ['2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04', '2026-09-05', '2026-09-08', '2026-09-09', '2026-09-10', '2026-09-11', '2026-09-12'];
    for (let dIdx = 0; dIdx < dates.length; dIdx++) {
      const dateStr = dates[dIdx];
      // Student 3 & Student 5 have lower attendance to trigger warning (<75%)
      let status = 'Present';
      if (stId === 3 && (dIdx === 1 || dIdx === 2 || dIdx === 4 || dIdx === 6)) status = 'Absent';
      if (stId === 5 && (dIdx === 0 || dIdx === 1 || dIdx === 4 || dIdx === 6 || dIdx === 8)) status = 'Absent';
      if (stId === 2 && dIdx === 3) status = 'Absent';

      sqliteDb.run(`INSERT OR IGNORE INTO attendance (student_id, subject_id, faculty_id, section_id, academic_session_id, date, status) VALUES 
        (${stId}, 1, 1, 1, 1, '${dateStr}', '${status}')`);
    }
  }

  console.log('Seed data successfully initialized!');
}

module.exports = {
  initDatabase,
  query,
  execute,
  getDbStatus: () => dbType
};
