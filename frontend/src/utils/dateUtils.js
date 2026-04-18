/**
 * Format date to YYYY-MM-DD
 */
export function formatDateToISO(date) {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format date for display (e.g., "Jan 15, 2024")
 */
export function formatDateDisplay(date) {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get date with time info
 */
export function formatDateWithTime(date) {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get status badge color
 */
export function getStatusBadgeClass(status) {
  const statusMap = {
    scheduled: 'badge-warning',
    completed: 'badge-success',
    cancelled: 'badge-danger',
  };
  return statusMap[status] || 'badge-gray';
}

/**
 * Get status display text
 */
export function getStatusDisplay(status) {
  const statusMap = {
    scheduled: 'Scheduled',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return statusMap[status] || status;
}

/**
 * Check if appointment is today
 */
export function isToday(date) {
  const today = new Date();
  const appointmentDate = new Date(date);
  return appointmentDate.toDateString() === today.toDateString();
}

/**
 * Check if appointment is in the past
 */
export function isPast(date) {
  const appointmentDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return appointmentDate < today;
}

/**
 * Get appointment duration in minutes
 */
export function getAppointmentDuration(startTime, endTime) {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  const startInMinutes = startHour * 60 + startMin;
  const endInMinutes = endHour * 60 + endMin;

  return endInMinutes - startInMinutes;
}

/**
 * Format appointment duration
 */
export function formatDuration(minutes) {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
