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


-- 1. Insert sample students (5 rows)
INSERT INTO Students (first_name, last_name, email, academic_level) VALUES
('Jennifer', 'Peterson', 'jennifer.peterson@live.lagcc.cuny.edu', 'College'),
('Jermany', 'Colon', 'jcolon@georgeschool.org', 'High School'),
('Maya', 'Angelou', 'mangelou@lagcc.cuny.edu', 'College'),
('Marcus', 'Garvey', 'mgarvey@codepath.org', 'Bootcamp'),
('Aaliyah', 'Stewart', 'astewart@oliverscholars.org', 'High School');

-- 2. Insert platforms where assignments live (5 rows)
INSERT INTO Platforms (platform_name, platform_url, is_digital) VALUES
('Brightspace', 'https://brightspace.cuny.edu', 1),
('MyOpenMath', 'https://www.myopenmath.com', 1),
('CodePath', 'https://courses.codepath.org', 1),
('Paper Handout', NULL, 0),
('Google Classroom', 'https://classroom.google.com', 1);

-- 3. Insert study tags (5 rows)
INSERT INTO Tags (tag_name) VALUES
('Exam Prep'),
('Coding Lab'),
('Paper Worksheet'),
('Group Project'),
('Urgent');

-- 4. Insert courses linked to students and their main platform (5 rows)
INSERT INTO Courses (student_id, default_platform_id, course_code, course_name, institution, term) VALUES
(1, 1, 'MAC 250', 'Relational Databases', 'LaGuardia CC', 'Fall 2026'),
(1, 2, 'MAT 201', 'Calculus I', 'LaGuardia CC', 'Fall 2026'),
(1, 3, 'TIP 102', 'Technical Interview Prep', 'CodePath', 'Fall 2026'),
(2, 5, 'HIST 301', 'AP World History', 'George School', 'Fall 2026'),
(2, 4, 'CHEM 201', 'Honors Chemistry', 'George School', 'Fall 2026');

-- 5. Insert digital and paper assignments (6 rows)
INSERT INTO Assignments (course_id, platform_id, title, description, due_date, submission_format, status, priority) VALUES
(1, 1, '3NF Normalization & ERD Diagram', 'Export DBML and PDF diagram for final project', '2026-11-19 23:59:00', 'Digital', 'Submitted', 'High'),
(2, 2, 'Derivatives & Chain Rule Set 4', 'Complete online problem set on MyOpenMath', '2026-11-21 23:59:00', 'Digital', 'In Progress', 'High'),
(2, 4, 'Related Rates Practice Worksheet', 'Printed packet handed out in class by Prof. Adames-Ng', '2026-11-24 10:30:00', 'Paper', 'Pending', 'Medium'),
(3, 3, 'Linked Lists & Two Pointers Lab', 'Pass all unit tests in CodePath portal', '2026-11-22 20:00:00', 'Digital', 'In Progress', 'High'),
(4, 5, 'DBQ Essay Outline: Industrial Revolution', 'Upload Google Doc outline before seminar', '2026-11-20 15:00:00', 'Digital', 'Pending', 'Medium'),
(5, 4, 'Stoichiometry Lab Report Packet', 'Handwritten calculations on physical lab sheet', '2026-11-25 14:00:00', 'Paper', 'Pending', 'High');

-- 6. Link assignments to tags in the junction table (7 rows)
INSERT INTO Assignment_Tags (assignment_id, tag_id) VALUES
(1, 4), -- 3NF ERD -> Group Project / Final Project
(2, 1), -- Calculus Set 4 -> Exam Prep
(3, 3), -- Related Rates -> Paper Worksheet
(3, 1), -- Related Rates -> Exam Prep
(4, 2), -- Linked Lists -> Coding Lab
(4, 5), -- Linked Lists -> Urgent
(6, 3); -- Stoichiometry -> Paper Worksheet

-- Query 1: Main Assignment Dashboard (4-Table INNER JOIN)
-- Shows each student's upcoming work, which class it is for, and where to turn it in
SELECT 
    s.first_name || ' ' || s.last_name AS student_name,
    c.course_code,
    c.institution,
    a.title AS assignment_title,
    p.platform_name,
    a.submission_format,
    a.due_date,
    a.status,
    a.priority
FROM Assignments a
INNER JOIN Courses c ON a.course_id = c.course_id
INNER JOIN Students s ON c.student_id = s.student_id
INNER JOIN Platforms p ON a.platform_id = p.platform_id
WHERE a.status != 'Submitted'
ORDER BY a.due_date ASC;


-- Query 2: Workload Breakdown by Platform & Format (JOIN + GROUP BY + COUNT)
-- Counts how many digital vs. paper assignments exist on each platform
SELECT 
    p.platform_name,
    a.submission_format,
    COUNT(a.assignment_id) AS total_assignments
FROM Platforms p
LEFT JOIN Assignments a ON p.platform_id = a.platform_id
GROUP BY p.platform_name, a.submission_format
ORDER BY total_assignments DESC;


-- Query 3: Tagged Assignments & Study Categories (Many-to-Many Junction JOIN)
-- Uses the junction table to show all tags attached to each assignment
SELECT 
    a.title AS assignment_title,
    c.course_code,
    a.priority,
    GROUP_CONCAT(t.tag_name, ', ') AS tags
FROM Assignments a
INNER JOIN Courses c ON a.course_id = c.course_id
INNER JOIN Assignment_Tags at ON a.assignment_id = at.assignment_id
INNER JOIN Tags t ON at.tag_id = t.tag_id
GROUP BY a.assignment_id, a.title, c.course_code, a.priority
ORDER BY a.priority ASC;