# DATA DICTIONARY
## STUDENT ATTENDANCE MANAGEMENT SYSTEM

---

### 1. TABLE: `users`
Stores system user authentication details.

| Field Name | Data Type | Size | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | Primary Key | AUTO_INCREMENT | Unique user ID |
| `username` | VARCHAR | 100 | UNIQUE, NOT NULL | Account login username |
| `email` | VARCHAR | 150 | UNIQUE, NOT NULL | Institutional email |
| `password` | VARCHAR | 255 | NOT NULL | BCrypt hashed password |
| `role` | ENUM | - | DEFAULT 'STUDENT' | Access role (`ADMIN`, `FACULTY`, `STUDENT`) |
| `status` | ENUM | - | DEFAULT 'Active' | Account state (`Active`, `Inactive`) |
| `created_at` | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |

---

### 2. TABLE: `students`
Stores student personal and academic enrollment data.

| Field Name | Data Type | Size | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | Primary Key | AUTO_INCREMENT | Unique student record ID |
| `user_id` | INT | Foreign Key | FK to `users.id` | Associated user login ID |
| `roll_number` | VARCHAR | 50 | UNIQUE, NOT NULL | University Roll / Enrollment Number |
| `name` | VARCHAR | 100 | NOT NULL | Student Full Name |
| `father_name` | VARCHAR | 100 | NULLABLE | Guardian / Father Name |
| `gender` | ENUM | - | NOT NULL | Gender (`Male`, `Female`, `Other`) |
| `course_id` | INT | Foreign Key | FK to `courses.id` | Enrolled Course ID |
| `semester` | INT | - | DEFAULT 1 | Current Semester (1-6) |
| `section_id` | INT | Foreign Key | FK to `sections.id` | Assigned Class Section ID |

---

### 3. TABLE: `attendance`
Stores daily lecture attendance transactions.

| Field Name | Data Type | Size | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | Primary Key | AUTO_INCREMENT | Unique attendance log ID |
| `student_id` | INT | Foreign Key | FK to `students.id` | Student ID |
| `subject_id` | INT | Foreign Key | FK to `subjects.id` | Subject Module ID |
| `faculty_id` | INT | Foreign Key | FK to `faculty.id` | Recording Faculty ID |
| `section_id` | INT | Foreign Key | FK to `sections.id` | Class Section ID |
| `date` | DATE | - | NOT NULL | Attendance Date |
| `status` | ENUM | - | NOT NULL | Status (`Present`, `Absent`, `Late`, `Leave`) |
| `remarks` | VARCHAR | 255 | NULLABLE | Optional notes |
