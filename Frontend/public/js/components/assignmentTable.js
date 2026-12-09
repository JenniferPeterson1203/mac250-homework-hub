import {
  formatDueDate,
  getFormatBadgeClass,
  getPriorityBadgeClass
} from '../utils/formatters.js';

export function renderAssignmentTable(assignments, { onStatusChange, onDelete }) {
  const pendingCount = assignments.filter((a) => a.status !== 'Submitted').length;
  document.getElementById('stats').textContent =
    `Showing ${assignments.length} assignments (${pendingCount} active)`;

  const tbody = document.getElementById('assignmentsBody');
  tbody.innerHTML = assignments
    .map(
      (a) => `
      <tr>
        <td><strong>${a.student_name}</strong></td>
        <td>${a.course_code}<br><small class="subtext">${a.institution}</small></td>
        <td><strong>${a.title}</strong><br><small class="subtext">${a.description || ''}</small></td>
        <td>${a.platform_name}</td>
        <td><span class="badge ${getFormatBadgeClass(a.submission_format)}">${a.submission_format}</span></td>
        <td>${formatDueDate(a.due_date)}</td>
        <td><span class="badge ${getPriorityBadgeClass(a.priority)}">${a.priority}</span></td>
        <td>
          <select class="status-select" data-id="${a.assignment_id}">
            <option value="Pending" ${a.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="In Progress" ${a.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Submitted" ${a.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
          </select>
        </td>
        <td>
          <button class="btn-delete" data-id="${a.assignment_id}">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('.status-select').forEach((select) => {
    select.addEventListener('change', (e) => {
      onStatusChange(e.target.dataset.id, e.target.value);
    });
  });

  tbody.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      onDelete(e.target.dataset.id);
    });
  });
}