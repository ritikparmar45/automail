export const OUTREACH_STATUSES = [
  'Draft',
  'Ready to Send',
  'Test Sent',
  'Sent',
  'Replied',
  'Follow-up',
  'Closed',
];

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getErrorMessage(error, fallback = 'Something went wrong') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function arrayToCommaText(arr) {
  return Array.isArray(arr) ? arr.join(', ') : '';
}

export function commaTextToArray(str) {
  return String(str || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}
