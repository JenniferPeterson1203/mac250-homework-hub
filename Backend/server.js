const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// allow json data from the frontend
app.use(express.json());

// show the html page from Frontend/public
app.use(express.static(path.join(__dirname, '../Frontend/public')));

// connect to our sqlite database
const dbPath = path.join(__dirname, 'homework_hub.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.log('Database connection error:', err.message);
  } else {
    console.log('Connected to homework_hub.db');
    db.run('PRAGMA foreign_keys = ON');
  }
});

// get all assignments using a join across 4 tables
app.get('/api/assignments', (req, res) => {
  const sql = `
    SELECT 
      a.assignment_id,
      s.first_name || ' ' || s.last_name AS student_name,
      c.course_code,
      c.institution,
      a.title,
      a.description,
      p.platform_name,
      a.submission_format,
      a.due_date,
      a.status,
      a.priority
    FROM Assignments a
    INNER JOIN Courses c ON a.course_id = c.course_id
    INNER JOIN Students s ON c.student_id = s.student_id
    INNER JOIN Platforms p ON a.platform_id = p.platform_id
    ORDER BY a.due_date ASC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// get courses and platforms for the dropdown menus
app.get('/api/options', (req, res) => {
  const coursesSql = `
    SELECT c.course_id, c.course_code, c.institution, s.first_name
    FROM Courses c
    INNER JOIN Students s ON c.student_id = s.student_id
  `;
  const platformsSql = 'SELECT platform_id, platform_name FROM Platforms';

  db.all(coursesSql, [], (err, courses) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    db.all(platformsSql, [], (err, platforms) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ courses: courses, platforms: platforms });
    });
  });
});

// add a new assignment (digital or paper)
app.post('/api/assignments', (req, res) => {
  const course_id = req.body.course_id;
  const platform_id = req.body.platform_id;
  const title = req.body.title;
  const description = req.body.description;
  const due_date = req.body.due_date;
  const submission_format = req.body.submission_format;
  const priority = req.body.priority;

  if (!course_id || !platform_id || !title || !due_date || !submission_format) {
    res.status(400).json({ error: 'Please fill out all required fields' });
    return;
  }

  const sql = `
    INSERT INTO Assignments (course_id, platform_id, title, description, due_date, submission_format, status, priority)
    VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)
  `;

  db.run(sql, [course_id, platform_id, title, description || '', due_date, submission_format, priority || 'Medium'], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.status(201).json({ message: 'Assignment added', id: this.lastID });
  });
});

// update assignment status (Pending, In Progress, Submitted)
app.patch('/api/assignments/:id', (req, res) => {
  const id = req.params.id;
  const status = req.body.status;

  const sql = 'UPDATE Assignments SET status = ? WHERE assignment_id = ?';

  db.run(sql, [status, id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Status updated' });
  });
});

// delete an assignment
app.delete('/api/assignments/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'DELETE FROM Assignments WHERE assignment_id = ?';

  db.run(sql, [id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Assignment deleted' });
  });
});

// start the server
app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});