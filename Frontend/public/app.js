let allAssignments = [];

// Format SQLite datetime ("2026-11-19 23:59:00") into "Nov 19, 2026 at 11:59 PM"
function formatDueDate(dateStr) {
  if (!dateStr) return '';
  const dateObj = new Date(dateStr.replace(' ', 'T'));
  if (isNaN(dateObj)) return dateStr;

  const datePart = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  const timePart = dateObj.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  });
  return `${datePart} at ${timePart}`;
}

// Load dropdown options (Courses and Platforms)
async function loadOptions() {
  const res = await fetch('/api/options');
  const data = await res.json();

  const courseSelect = document.getElementById('courseSelect');
  courseSelect.innerHTML =
    '<option value="" disabled selected>-- Select Course & Student --</option>' +
    data.courses
      .map(
        (c) =>
          `<option value="${c.course_id}">${c.course_code} (${c.institution}) - ${c.first_name}</option>`
      )
      .join('');

  const platformSelect = document.getElementById('platformSelect');
  platformSelect.innerHTML =
    '<option value="" disabled selected>-- Select Platform --</option>' +
    data.platforms
      .map((p) => `<option value="${p.platform_id}">${p.platform_name}</option>`)
      .join('');
}

// Load assignments from backend JOIN route
async function loadAssignments() {
  const res = await fetch('/api/assignments');
  allAssignments = await res.json();

  const studentFilter = document.getElementById('studentFilter');
  const currentVal = studentFilter.value;
  const students = [...new Set(allAssignments.map((a) => a.student_name))];

  studentFilter.innerHTML =
    '<option value="ALL">All Students</option>' +
    students.map((s) => `<option value="${s}">${s}</option>`).join('');

  if (students.includes(currentVal)) {
    studentFilter.value = currentVal;
  }

  renderTable();
}

// Render filtered table rows
function renderTable() {
  const selectedStudent = document.getElementById('studentFilter').value;
  const selectedFormat = document.getElementById('formatFilter').value;

  const filtered = allAssignments.filter((a) => {
    const matchStudent = selectedStudent === 'ALL' || a.student_name === selectedStudent;
    const matchFormat = selectedFormat === 'ALL' || a.submission_format === selectedFormat;
    return matchStudent && matchFormat;
  });

  const pendingCount = filtered.filter((a) => a.status !== 'Submitted').length;
  document.getElementById('stats').textContent =
    `Showing ${filtered.length} assignments (${pendingCount} active)`;

  const tbody = document.getElementById('assignmentsBody');
  tbody.innerHTML = filtered
    .map(
      (a) => `
      <tr>
        <td><strong>${a.student_name}</strong></td>
        <td>${a.course_code}<br><small class="subtext">${a.institution}</small></td>
        <td><strong>${a.title}</strong><br><small class="subtext">${a.description || ''}</small></td>
        <td>${a.platform_name}</td>
        <td><span class="badge ${a.submission_format === 'Paper' ? 'badge-paper' : 'badge-digital'}">${a.submission_format}</span></td>
        <td>${formatDueDate(a.due_date)}</td>
        <td><span class="badge badge-${a.priority.toLowerCase()}">${a.priority}</span></td>
        <td>
          <select onchange="updateStatus(${a.assignment_id}, this.value)">
            <option value="Pending" ${a.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="In Progress" ${a.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Submitted" ${a.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
          </select>
        </td>
        <td>
          <button class="btn-delete" onclick="deleteAssignment(${a.assignment_id})">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

// Handle form submission
document.getElementById('assignmentForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    course_id: document.getElementById('courseSelect').value,
    platform_id: document.getElementById('platformSelect').value,
    title: document.getElementById('titleInput').value,
    submission_format: document.getElementById('formatSelect').value,
    priority: document.getElementById('prioritySelect').value,
    due_date: document.getElementById('dueDateInput').value.replace('T', ' ') + ':00',
    description: document.getElementById('descInput').value
  };

  const res = await fetch('/api/assignments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    document.getElementById('assignmentForm').reset();
    loadAssignments();
  } else {
    alert('Error adding assignment');
  }
});

// Update status
async function updateStatus(id, newStatus) {
  await fetch(`/api/assignments/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: newStatus })
  });
  loadAssignments();
}

// Delete assignment
async function deleteAssignment(id) {
  await fetch(`/api/assignments/${id}`, { method: 'DELETE' });
  loadAssignments();
}

document.getElementById('studentFilter').addEventListener('change', renderTable);
document.getElementById('formatFilter').addEventListener('change', renderTable);

loadOptions();
loadAssignments();