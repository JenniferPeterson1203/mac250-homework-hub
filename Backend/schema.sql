-- Turn on foreign key checks in SQLite so relationships are enforced
PRAGMA foreign_keys = ON;

-- 1. Students table (parent table)
-- Stores each student using the app (college, bootcamp, or high school)
CREATE TABLE Students (
    student_id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    academic_level VARCHAR(30) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Platforms table (parent table)
-- Keeps track of where homework is posted (Brightspace, MyOpenMath, Paper, etc.)
CREATE TABLE Platforms (
    platform_id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform_name VARCHAR(50) UNIQUE NOT NULL,
    platform_url VARCHAR(255),
    is_digital BOOLEAN NOT NULL DEFAULT 1
);

-- 3. Tags table (parent table)
-- Reusable labels so students can organize tasks by category
CREATE TABLE Tags (
    tag_id INTEGER PRIMARY KEY AUTOINCREMENT,
    tag_name VARCHAR(40) UNIQUE NOT NULL
);

-- 4. Courses table (child of Students and Platforms)
-- Links each class to a student and the main website they use for that class
CREATE TABLE Courses (
    course_id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    default_platform_id INTEGER NOT NULL,
    course_code VARCHAR(20) NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    institution VARCHAR(100) NOT NULL,
    term VARCHAR(30) NOT NULL,
    FOREIGN KEY (student_id) REFERENCES Students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (default_platform_id) REFERENCES Platforms(platform_id)
);

-- 5. Assignments table (child of Courses and Platforms)
-- Stores all digital and paper homework tasks and their due dates
CREATE TABLE Assignments (
    assignment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    platform_id INTEGER NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    due_date DATETIME NOT NULL,
    submission_format VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    priority VARCHAR(15) NOT NULL DEFAULT 'Medium',
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE,
    FOREIGN KEY (platform_id) REFERENCES Platforms(platform_id)
);

-- 6. Assignment_Tags junction table
-- Connects Assignments and Tags (this is for the many-to-many relationship)
CREATE TABLE Assignment_Tags (
    assignment_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL,
    PRIMARY KEY (assignment_id, tag_id),
    FOREIGN KEY (assignment_id) REFERENCES Assignments(assignment_id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES Tags(tag_id) ON DELETE CASCADE
);