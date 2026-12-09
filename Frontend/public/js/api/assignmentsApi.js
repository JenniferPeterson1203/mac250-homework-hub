export async function fetchOptions() {
  const res = await fetch('/api/options');
  if (!res.ok) throw new Error('Failed to load dropdown options');
  return res.json();
}

export async function fetchAssignments() {
  const res = await fetch('/api/assignments');
  if (!res.ok) throw new Error('Failed to load assignments');
  return res.json();
}

export async function createAssignment(payload) {
  const res = await fetch('/api/assignments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to create assignment');
  return res.json();
}

export async function patchAssignmentStatus(id, status) {
  const res = await fetch(`/api/assignments/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update status');
  return res.json();
}

export async function removeAssignment(id) {
  const res = await fetch(`/api/assignments/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete assignment');
  return res.json();
}