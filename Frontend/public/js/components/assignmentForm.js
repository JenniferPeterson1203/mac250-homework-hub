import { createAssignment } from '../api/assignmentsApi.js';

export function populateFormDropdowns({ courses, platforms }) {
  const courseSelect = document.getElementById('courseSelect');
  courseSelect.innerHTML =
    '<option value="" disabled selected>-- Select Course & Student --</option>' +
    courses
      .map(
        (c) =>
          `<option value="${c.course_id}">${c.course_code} (${c.institution}) - ${c.first_name}</option>`
      )
      .join('');

  const platformSelect = document.getElementById('platformSelect');
  platformSelect.innerHTML =
    '<option value="" disabled selected>-- Select Platform --</option>' +
    platforms
      .map((p) => `<option value="${p.platform_id}">${p.platform_name}</option>`)
      .join('');
}

export function initAssignmentForm(onAssignmentCreated) {
  const form = document.getElementById('assignmentForm');

  form.addEventListener('submit', async (e) => {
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

    try {
      await createAssignment(payload);
      form.reset();
      await onAssignmentCreated();
    } catch (err) {
      alert(err.message);
    }
  });
}