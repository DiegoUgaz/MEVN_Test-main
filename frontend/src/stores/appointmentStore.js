import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as appointmentService from '../services/appointmentService';

export const useAppointmentStore = defineStore('appointment', () => {
  // State
  const appointments = ref([]);
  const loading = ref(false);
  const error = ref(null);
  const selectedAppointment = ref(null);
  const conflicts = ref([]);
  const hasConflicts = ref(false);

  // Computed
  const appointmentCount = computed(() => appointments.value.length);

  const appointmentsByStatus = computed(() => {
    return {
      scheduled: appointments.value.filter((apt) => apt.status === 'scheduled').length,
      completed: appointments.value.filter((apt) => apt.status === 'completed').length,
      cancelled: appointments.value.filter((apt) => apt.status === 'cancelled').length,
    };
  });

  // Actions
  const fetchAppointments = async (filters = {}) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await appointmentService.getAppointments(filters);
      appointments.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to fetch appointments';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchAppointmentById = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await appointmentService.getAppointmentById(id);
      selectedAppointment.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to fetch appointment';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createAppointment = async (appointmentData) => {
    loading.value = true;
    error.value = null;
    hasConflicts.value = false;
    conflicts.value = [];
    try {
      const response = await appointmentService.createAppointment(appointmentData);
      appointments.value.push(response.data.data);
      return response.data;
    } catch (err) {
      const errorData = err.response?.data;
      if (err.response?.status === 409) {
        hasConflicts.value = true;
        conflicts.value = errorData?.conflicts || [];
        error.value = errorData?.message || 'Appointment conflicts with existing appointments';
      } else {
        error.value = errorData?.message || 'Failed to create appointment';
      }
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateAppointment = async (id, appointmentData) => {
    loading.value = true;
    error.value = null;
    hasConflicts.value = false;
    conflicts.value = [];
    try {
      const response = await appointmentService.updateAppointment(id, appointmentData);
      const index = appointments.value.findIndex((apt) => apt._id === id);
      if (index !== -1) {
        appointments.value[index] = response.data.data;
      }
      return response.data;
    } catch (err) {
      const errorData = err.response?.data;
      if (err.response?.status === 409) {
        hasConflicts.value = true;
        conflicts.value = errorData?.conflicts || [];
        error.value = errorData?.message || 'Updated appointment conflicts with existing appointments';
      } else {
        error.value = errorData?.message || 'Failed to update appointment';
      }
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteAppointment = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await appointmentService.deleteAppointment(id);
      appointments.value = appointments.value.filter((apt) => apt._id !== id);
      return response.data;
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to delete appointment';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const checkConflicts = async (params) => {
    try {
      const response = await appointmentService.checkConflicts(params);
      hasConflicts.value = response.data.hasConflicts;
      conflicts.value = response.data.conflicts || [];
      return response.data;
    } catch (err) {
      console.error('Error checking conflicts:', err);
      throw err;
    }
  };

  const clearError = () => {
    error.value = null;
  };

  const clearConflicts = () => {
    conflicts.value = [];
    hasConflicts.value = false;
  };

  return {
    // State
    appointments,
    loading,
    error,
    selectedAppointment,
    conflicts,
    hasConflicts,

    // Computed
    appointmentCount,
    appointmentsByStatus,

    // Actions
    fetchAppointments,
    fetchAppointmentById,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    checkConflicts,
    clearError,
    clearConflicts,
  };
});
