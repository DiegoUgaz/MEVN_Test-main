<template>
  <div class="card">
    <h2 class="text-2xl font-bold mb-6 text-gray-800">
      {{ isEditing ? 'Edit Appointment' : 'Create New Appointment' }}
    </h2>

    <ConflictAlert
      :conflicts="store.conflicts"
      :has-conflicts="store.hasConflicts"
      @close="handleCloseConflicts"
      @view-schedule="handleViewSchedule"
    />

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Patient Name -->
      <div class="form-group">
        <label for="patientName" class="label">Patient Name *</label>
        <input
          id="patientName"
          v-model="form.patientName"
          type="text"
          class="input-field"
          placeholder="Enter patient name"
          required
          minlength="2"
        />
      </div>

      <!-- Doctor Name -->
      <div class="form-group">
        <label for="doctorName" class="label">Doctor Name *</label>
        <input
          id="doctorName"
          v-model="form.doctorName"
          type="text"
          class="input-field"
          placeholder="Enter doctor name"
          required
          minlength="2"
        />
      </div>

      <!-- Date -->
      <div class="form-group">
        <label for="date" class="label">Date *</label>
        <input
          id="date"
          v-model="form.date"
          type="date"
          class="input-field"
          required
          :min="today"
        />
      </div>

      <!-- Time Range -->
      <div class="grid grid-cols-2 gap-4">
        <div class="form-group">
          <label for="startTime" class="label">Start Time *</label>
          <input
            id="startTime"
            v-model="form.startTime"
            type="time"
            class="input-field"
            required
          />
        </div>
        <div class="form-group">
          <label for="endTime" class="label">End Time *</label>
          <input
            id="endTime"
            v-model="form.endTime"
            type="time"
            class="input-field"
            required
          />
        </div>
      </div>

      <!-- Reason -->
      <div class="form-group">
        <label for="reason" class="label">Reason *</label>
        <textarea
          id="reason"
          v-model="form.reason"
          class="input-field resize-vertical"
          placeholder="Enter appointment reason"
          rows="4"
          required
          minlength="5"
          maxlength="500"
        />
      </div>

      <!-- Status -->
      <div class="form-group">
        <label for="status" class="label">Status</label>
        <select v-model="form.status" id="status" class="input-field">
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <!-- Error Message -->
      <div
        v-if="store.error && !store.hasConflicts"
        class="p-4 bg-danger-50 border border-danger-200 rounded-md text-danger-700"
      >
        {{ store.error }}
      </div>

      <!-- Submit Button -->
      <div class="flex gap-3 pt-4 border-t">
        <button
          type="submit"
          :disabled="store.loading"
          class="btn btn-primary"
        >
          {{ store.loading ? '⏳ Processing...' : isEditing ? 'Update Appointment' : 'Create Appointment' }}
        </button>
        <button
          type="button"
          @click="handleCancel"
          class="btn btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAppointmentStore } from '../stores/appointmentStore';
import { formatDateToISO } from '../utils/dateUtils';
import ConflictAlert from './ConflictAlert.vue';

const props = defineProps({
  appointmentId: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(['success', 'cancel']);

const store = useAppointmentStore();

const form = ref({
  patientName: '',
  doctorName: '',
  date: '',
  startTime: '',
  endTime: '',
  reason: '',
  status: 'scheduled',
});

const isEditing = computed(() => !!props.appointmentId);

const today = computed(() => {
  const date = new Date();
  return formatDateToISO(date);
});

onMounted(async () => {
  if (isEditing.value) {
    try {
      await store.fetchAppointmentById(props.appointmentId);
      if (store.selectedAppointment) {
        const apt = store.selectedAppointment;
        form.value = {
          patientName: apt.patientName,
          doctorName: apt.doctorName,
          date: formatDateToISO(apt.date),
          startTime: apt.startTime,
          endTime: apt.endTime,
          reason: apt.reason,
          status: apt.status,
        };
      }
    } catch (error) {
      console.error('Failed to load appointment:', error);
    }
  }
});

const handleSubmit = async () => {
  store.clearError();
  try {
    if (isEditing.value) {
      await store.updateAppointment(props.appointmentId, form.value);
    } else {
      await store.createAppointment(form.value);
    }
    emit('success');
  } catch (error) {
    console.error('Failed to save appointment:', error);
  }
};

const handleCancel = () => {
  store.clearError();
  store.clearConflicts();
  emit('cancel');
};

const handleCloseConflicts = () => {
  store.clearConflicts();
};

const handleViewSchedule = () => {
  emit('cancel');
};
</script>
