# PROJECT DEVELOPMENT SCHEDULING & PERT CHART
## STUDENT ATTENDANCE MANAGEMENT SYSTEM

### Project Duration & Timeline Breakdown

| Activity ID | Task Description | Predecessor | Duration (Days) |
| :--- | :--- | :--- | :--- |
| **A** | Requirement Analysis & Feasibility Study | None | 5 |
| **B** | System Design (ERD, DFD, Architecture) | A | 4 |
| **C** | Database Schema & Seed Data Creation | B | 3 |
| **D** | Backend REST API Development (Express/Node) | C | 8 |
| **E** | Frontend UI Development (React/Tailwind) | B | 10 |
| **F** | Attendance Calculation & Report Module | D, E | 5 |
| **G** | Integration & Automated Unit Testing | F | 4 |
| **H** | Documentation & User Manual | G | 3 |
| **Total Duration** | | | **42 Days** |

---

### PERT NETWORK DIAGRAM

```mermaid
gantt
    title Student Attendance Management System Development Timeline
    dateFormat  YYYY-MM-DD
    section Phase 1: Planning
    Requirement Analysis     :a1, 2026-01-01, 5d
    System Design & ERD      :a2, after a1, 4d
    section Phase 2: Core Dev
    Database Architecture    :b1, after a2, 3d
    Backend REST API Dev     :b2, after b1, 8d
    Frontend React UI        :b3, after a2, 10d
    section Phase 3: Integration
    Attendance Engine        :c1, after b2 b3, 5d
    System Testing           :c2, after c1, 4d
    section Phase 4: Finalization
    Academic Documentation   :d1, after c2, 3d
```

### Critical Path Analysis
- Critical Path: **A &rarr; B &rarr; E &rarr; F &rarr; G &rarr; H**
- Total Critical Slack Time: 0 Days
- Total Project Completion Window: **6 Weeks (42 Calendar Days)**
