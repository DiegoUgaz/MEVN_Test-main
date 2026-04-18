/**
 * Convert time string "HH:mm" to minutes since midnight
 * @param {string} timeStr - Time in "HH:mm" format
 * @returns {number} Minutes since midnight
 */
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Check if two appointments overlap
 * Overlapping logic: (newStart < existingEnd) AND (newEnd > existingStart)
 * BUT consecutive appointments (exact same start/end times) should NOT be considered overlapping
 * @param {string} newStart - New appointment start time (HH:mm)
 * @param {string} newEnd - New appointment end time (HH:mm)
 * @param {string} existingStart - Existing appointment start time (HH:mm)
 * @param {string} existingEnd - Existing appointment end time (HH:mm)
 * @returns {boolean} True if appointments overlap
 */
function timesOverlap(newStart, newEnd, existingStart, existingEnd) {
  const newStartMin = timeToMinutes(newStart);
  const newEndMin = timeToMinutes(newEnd);
  const existingStartMin = timeToMinutes(existingStart);
  const existingEndMin = timeToMinutes(existingEnd);

  // Overlapping condition: (newStart < existingEnd) AND (newEnd > existingStart)
  // Consecutive appointments (exact same times) should NOT overlap
  return newStartMin < existingEndMin && newEndMin > existingStartMin;
}

/**
 * Find conflicting appointments
 * @param {Array} appointments - Array of appointment objects from MongoDB
 * @param {Object} newAppointment - New or edited appointment object
 * @param {string} newAppointment.doctorName - Doctor name to check conflicts for
 * @param {Date} newAppointment.date - Appointment date
 * @param {string} newAppointment.startTime - Start time (HH:mm)
 * @param {string} newAppointment.endTime - End time (HH:mm)
 * @param {string} [newAppointment._id] - ID to exclude (for edits)
 * @returns {Array} Array of conflicting appointments
 */
function findConflicts(appointments, newAppointment) {
  const newDateStr = new Date(newAppointment.date).toDateString();

  const conflicts = appointments.filter((existing) => {
    // Exclude the same appointment if it's an edit operation
    if (newAppointment._id && existing._id.toString() === newAppointment._id.toString()) {
      return false;
    }

    // Only check conflicts for the same doctor
    if (existing.doctorName !== newAppointment.doctorName) {
      return false;
    }

    // Only check conflicts for the same date
    const existingDateStr = new Date(existing.date).toDateString();
    if (existingDateStr !== newDateStr) {
      return false;
    }

    // Only check non-cancelled appointments
    if (existing.status === 'cancelled') {
      return false;
    }

    // Check if times overlap
    return timesOverlap(
      newAppointment.startTime,
      newAppointment.endTime,
      existing.startTime,
      existing.endTime
    );
  });

  return conflicts;
}

module.exports = {
  timeToMinutes,
  timesOverlap,
  findConflicts,
};
