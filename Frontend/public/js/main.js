import {
  fetchOptions,
  fetchAssignments,
  patchAssignmentStatus,
  removeAssignment
} from './api/assignmentsApi.js';
import {
  populateFormDropdowns,
  initAssignmentForm
} from './components/assignmentForm.js';
import {
  syncStudentFilterOptions,
  getActiveFilters,
  initFilterBar
} from './components/filterBar.js';
import { renderAssignmentTable } from './components/assignmentTable.js';

let allAssignments = [];

function renderFilteredView() {
  const { student, format } = getActiveFilters();

  const filtered = allAssignments.filter((a) => {
    const matchStudent = student === 'ALL' || a.student_name === student;
    const matchFormat = format === 'ALL' || a.submission_format === format;
    return matchStudent && matchFormat;
  });

  renderAssignmentTable(filtered, {
    onStatusChange: async (id, newStatus) => {
      await patchAssignmentStatus(id, newStatus);
      await refreshAssignments();
    },
    onDelete: async (id) => {
      await removeAssignment(id);
      await refreshAssignments();
    }
  });
}

async function refreshAssignments() {
  allAssignments = await fetchAssignments();
  syncStudentFilterOptions(allAssignments);
  renderFilteredView();
}

async function initApp() {
  const options = await fetchOptions();
  populateFormDropdowns(options);

  initAssignmentForm(refreshAssignments);
  initFilterBar(renderFilteredView);

  await refreshAssignments();
}

initApp();