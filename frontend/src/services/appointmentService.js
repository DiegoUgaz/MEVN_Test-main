import apiClient from './apiClient';

/**
 * Get all appointments with optional filters
 */
export const getAppointments = (filters = {}) => {
  return apiClient.get('/appointments', { params: filters });
};

/**
 * Get a single appointment by ID
 */
export const getAppointmentById = (id) => {
  return apiClient.get(`/appointments/${id}`);
};

/**
 * Create a new appointment
 */
export const createAppointment = (appointmentData) => {
  return apiClient.post('/appointments', appointmentData);
};

/**
 * Update an appointment
 */
export const updateAppointment = (id, appointmentData) => {
  return apiClient.put(`/appointments/${id}`, appointmentData);
};

/**
 * Delete an appointment
 */
export const deleteAppointment = (id) => {
  return apiClient.delete(`/appointments/${id}`);
};

/**
 * Check for conflicts
 */
export const checkConflicts = (params) => {
  return apiClient.get('/appointments/conflicts/check', { params });
};

export default {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  checkConflicts,
};
