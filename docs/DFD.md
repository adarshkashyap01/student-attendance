# DATA FLOW DIAGRAMS (DFD)
## STUDENT ATTENDANCE MANAGEMENT SYSTEM

---

### 1. CONTEXT LEVEL DFD (LEVEL 0)

```mermaid
graph TD
    Admin((Administrator)) -->|Manage Users, Courses, Subjects| System[Student Attendance Management System]
    Faculty((Faculty Member)) -->|Select Batch & Mark Attendance| System
    Student((Student)) -->|Request Own Attendance & Reports| System

    System -->|System Reports & Analytics| Admin
    System -->|Roster & Class History| Faculty
    System -->|Attendance % & Warning Alerts| Student
```

---

### 2. LEVEL 1 DFD (DETAILED PROCESS BREAKDOWN)

```mermaid
graph TD
    Admin((Administrator)) -->|Login Credentials| P1[1.0 Authentication Process]
    Faculty((Faculty)) -->|Login Credentials| P1
    Student((Student)) -->|Login Credentials| P1

    P1 -->|Validate Token & Role| DS1[(D1: Users Store)]
    
    Admin -->|Student / Faculty Data| P2[2.0 User & Course Management]
    P2 -->|Save Profiles & Classes| DS2[(D2: Students / Courses Store)]

    Faculty -->|Submit Attendance Sheet| P3[3.0 Attendance Recording Engine]
    P3 -->|Store Daily Log| DS3[(D3: Attendance Store)]

    P3 -->|Trigger Math Engine| P4[4.0 Percentage Calculator]
    DS3 -->|Read Historical Logs| P4

    P4 -->|Update Stats| DS4[(D4: Summary & Analytics)]

    Student -->|View Dashboard| P5[5.0 Report & Defaulter Generator]
    DS4 -->|Compute Shortage <75%| P5
    P5 -->|Generate PDF / CSV| Student
    P5 -->|System Audits| Admin
```

---

### Data Flow Descriptions
1. **1.0 Authentication**: Verifies JWT session token and role authorization.
2. **2.0 User & Course Management**: Executes CRUD operations on student rosters and curriculum structures.
3. **3.0 Attendance Recording Engine**: Validates date/subject inputs and persists attendance status.
4. **4.0 Percentage Calculator**: Executes mathematical formula $\frac{\text{Present}}{\text{Total}} \times 100$.
5. **5.0 Report & Defaulter Generator**: Formats attendance tables and evaluates low attendance threshold warnings.
