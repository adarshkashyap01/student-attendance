# SYSTEM FLOWCHART & WORKFLOWS
## STUDENT ATTENDANCE MANAGEMENT SYSTEM

---

### 1. GENERAL SYSTEM FLOWCHART

```mermaid
flowchart TD
    Start([User Opens Web App]) --> Login[Enter Email/Username & Password]
    Login --> AuthCheck{Credentials Valid?}
    AuthCheck -- No --> Error[Display Invalid Credentials Toast]
    Error --> Login
    AuthCheck -- Yes --> RoleCheck{Check User Role}

    RoleCheck -- ADMIN --> AdminDash[Admin Dashboard]
    RoleCheck -- FACULTY --> FacultyDash[Faculty Dashboard]
    RoleCheck -- STUDENT --> StudentDash[Student Dashboard]

    AdminDash --> AdminActions[Manage Students/Faculty/Courses & Reports]
    FacultyDash --> MarkAtt[Select Class, Subject & Date]
    StudentDash --> ViewStats[View Attendance % & Download PDF]

    MarkAtt --> SubmitAtt[Save Attendance Roster to MySQL]
    SubmitAtt --> CalcEngine[Auto-calculate Percentage & Check Threshold <75%]
    CalcEngine --> End([Database Updated])
```

---

### 2. ATTENDANCE MARKING WORKFLOW (FACULTY)

```mermaid
flowchart TD
    FStart([Faculty Clicks Mark Attendance]) --> SelectBatch[Select Course, Semester, Section, Subject & Date]
    SelectBatch --> FetchRoster[Fetch Enrolled Students from DB]
    FetchRoster --> CheckMarked{Already Marked for Date?}
    CheckMarked -- Yes --> PreFill[Pre-fill Existing Statuses for Editing]
    CheckMarked -- No --> DefaultPresent[Default All Students to Present]

    PreFill --> MarkToggles[Toggle Present/Absent per Student or Mark All]
    DefaultPresent --> MarkToggles

    MarkToggles --> ClickSave[Click Save Attendance]
    ClickSave --> ConfirmModal{Confirm Submission?}
    ConfirmModal -- Cancel --> MarkToggles
    ConfirmModal -- Confirm --> SaveDB[(Insert / Update MySQL Attendance Records)]

    SaveDB --> Toast[Display Success Notification]
    Toast --> FEnd([Complete])
```
