// Format SQLite datetime ("2026-11-19 23:59:00") into "Nov 19, 2026 at 11:59 PM"
export function formatDueDate(dateStr) {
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

export function getFormatBadgeClass(format) {
  return format === 'Paper' ? 'badge-paper' : 'badge-digital';
}

export function getPriorityBadgeClass(priority) {
  return `badge-${priority.toLowerCase()}`;
}