/**
 * Format a date-like value as YYYY-MM-DD using the India business timezone.
 * Using toISOString() converts to UTC and shifts IST midnight values back a
 * day, so date inputs must be formatted in Asia/Kolkata instead.
 */
export const toDateInputIST = (value) => {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
};
