export function syncStudentFilterOptions(assignments) {
  const studentFilter = document.getElementById('studentFilter');
  const currentVal = studentFilter.value;
  const students = [...new Set(assignments.map((a) => a.student_name))];

  studentFilter.innerHTML =
    '<option value="ALL">All Students</option>' +
    students.map((s) => `<option value="${s}">${s}</option>`).join('');

  if (students.includes(currentVal)) {
    studentFilter.value = currentVal;
  }
}

export function getActiveFilters() {
  return {
    student: document.getElementById('studentFilter').value,
    format: document.getElementById('formatFilter').value
  };
}

export function initFilterBar(onFilterChange) {
  document.getElementById('studentFilter').addEventListener('change', onFilterChange);
  document.getElementById('formatFilter').addEventListener('change', onFilterChange);
}