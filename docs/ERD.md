# ENTITY RELATIONSHIP DIAGRAM (ERD)
## STUDENT ATTENDANCE MANAGEMENT SYSTEM

```mermaid
erDiagram
    USERS ||--o| FACULTY : "has profile"
    USERS ||--o| STUDENTS : "has profile"
    COURSES ||--o{ SECTIONS : "contains"
    COURSES ||--o{ SUBJECTS : "includes"
    SECTIONS ||--o{ STUDENTS : "enrolls"
    ACADEMIC_SESSIONS ||--o{ SECTIONS : "belongs to"
    FACULTY ||--o{ FACULTY_SUBJECTS : "teaches"
    SUBJECTS ||--o{ FACULTY_SUBJECTS : "assigned to"
    SECTIONS ||--o{ FACULTY_SUBJECTS : "assigned in"
    STUDENTS ||--o{ ATTENDANCE : "has records"
    SUBJECTS ||--o{ ATTENDANCE : "has records"
    FACULTY ||--o{ ATTENDANCE : "marks"

    USERS {
        int id PK
        string username
        string email
        string password
        string role
        string status
    }

    COURSES {
        int id PK
        string course_code
        string course_name
        string department
        int duration_years
    }

    SECTIONS {
        int id PK
        int course_id FK
        int semester
        string section_name
        int academic_session_id FK
    }

    FACULTY {
        int id PK
        int user_id FK
        string employee_id
        string name
        string email
        string department
        string designation
    }

    STUDENTS {
        int id PK
        int user_id FK
        string roll_number
        string name
        string email
        int course_id FK
        int semester
        int section_id FK
    }

    SUBJECTS {
        int id PK
        string subject_code
        string subject_name
        int course_id FK
        int semester
        int credits
    }

    ATTENDANCE {
        int id PK
        int student_id FK
        int subject_id FK
        int faculty_id FK
        int section_id FK
        date date
        string status
    }
```

### Entity Descriptions
- **USERS**: Core authentication accounts storing login credentials, hashed passwords, and assigned system role (`ADMIN`, `FACULTY`, `STUDENT`).
- **STUDENTS**: Personal and academic profile records referencing `COURSES` and `SECTIONS`.
- **FACULTY**: Academic staff profile storing employee details and department affiliations.
- **COURSES**: Degree programs (e.g. BCA, MCA).
- **SUBJECTS**: Course modules associated with specific semesters and credit hours.
- **ATTENDANCE**: Transactional attendance log entries referencing Student, Subject, Faculty, Date, and Status.
