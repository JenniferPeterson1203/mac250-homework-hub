# Homework Hub

A unified assignment tracker built to solve a real everyday problem: keeping track of both **digital** and **paper** schoolwork scattered across multiple platforms.

## Why I Built This
As a Computer Science / Programming & Software Development student at CUNY LaGuardia Community College also taking technical prep courses through CodePath—and watching my daughter balance digital portals alongside physical worksheets in high school—it is easy for deadlines to slip through the cracks when assignments live on Brightspace, MyOpenMath, CodePath, Google Classroom, and paper handouts.

I started **Homework Hub** for my **MAC 250 (Relational Databases)** final project to design a clean 3NF relational backend from scratch, with plans to keep expanding it after the semester with calendar (`.ics`) imports and automated reminders.

## Database Architecture (3NF)
The SQLite database (`Backend/homework_hub.db`) uses 6 normalized tables:
- **`Students`**: Tracks learners across high school, college, and bootcamp programs.
- **`Platforms`**: Stores digital portals and physical sources (`Brightspace`, `MyOpenMath`, `CodePath`, `Paper Handout`, `Google Classroom`).
- **`Courses`**: Connects students to their classes and default platforms.
- **`Assignments`**: Stores due dates, priority levels, statuses (`Pending`, `In Progress`, `Submitted`), and submission formats (`Digital` vs. `Paper`).
- **`Tags`**: Reusable study labels (`Exam Prep`, `Coding Lab`, `Paper Worksheet`, `Group Project`, `Urgent`).
- **`Assignment_Tags`**: Junction table resolving the many-to-many relationship between assignments and tags.

## Project Structure
```text
homework-hub/
├── Backend/
│   ├── homework_hub.db     # SQLite database file
│   ├── schema.sql          # DDL: CREATE TABLE statements with PKs, FKs, constraints
│   ├── seed.sql            # DML: Realistic sample data
│   ├── queries.sql         # Analytical multi-table JOIN queries
│   └── server.js           # Node.js + Express REST API
├── Frontend/
│   └── public/
│       ├── index.html
│       ├── styles/
│       │   └── main.css
│       └── js/
│           ├── main.js
│           ├── api/
│           │   └── assignmentsApi.js
│           ├── components/
│           │   ├── assignmentForm.js
│           │   ├── assignmentTable.js
│           │   └── filterBar.js
│           └── utils/
│               └── formatters.js
└── docs/
    ├── homework_hub.dbml           # Conceptual ERD in DBML
    ├── homework_hub_erd.pdf        # Exported visual ERD diagram
    └── homework_hub_complete.sql   # Master SQL script (DDL + DML + Queries)
```

## How to Run Locally

1. Clone the repository:
```bash
git clone https://github.com/JenniferPeterson1203/mac250-homework-hub.git
cd mac250-homework-hub
```
2. Install dependencies:

```Bash
npm install
```
3. Start the server:

```Bash
node Backend/server.js
```