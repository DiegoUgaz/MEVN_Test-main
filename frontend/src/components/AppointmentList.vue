<template>
  <div>
    <!-- Filters Section -->
    <div class="card mb-6">
      <h3 class="text-lg font-semibold mb-4 text-gray-800">Filters</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label for="filterDate" class="label">Filter by Date</label>
          <input
            id="filterDate"
            v-model="filters.date"
            type="date"
            class="input-field"
            @change="handleFilterChange"
          />
        </div>
        <div>
          <label for="filterDoctor" class="label">Filter by Doctor</label>
          <input
            id="filterDoctor"
            v-model="filters.doctorName"
            type="text"
            class="input-field"
            placeholder="Doctor name"
            @change="handleFilterChange"
          />
        </div>
        <div>
          <label for="filterStatus" class="label">Filter by Status</label>
          <select
            id="filterStatus"
            v-model="filters.status"
            class="input-field"
            @change="handleFilterChange"
          >
            <option value="">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="store.loading" class="card text-center py-12">
      <p class="text-gray-600 text-lg">⏳ Loading appointments...</p>
    </div>

    <!-- Error State -->
    <div
      v-else-if="store.error && !store.hasConflicts"
      class="card bg-danger-50 border-2 border-danger-600"
    >
      <p class="text-danger-700">❌ {{ store.error }}</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="appointments.length === 0" class="card text-center py-12">
      <p class="text-gray-600 text-lg mb-4">📭 No appointments found</p>
      <button @click="handleNewAppointment" class="btn btn-primary">
        Create First Appointment
      </button>
    </div>

    <!-- Appointments Table -->
    <div v-else class="card overflow-x-auto">
      <table class="table-base">
        <thead class="table-header">
          <tr>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date & Time</th>
            <th>Duration</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody class="table-body">
          <tr v-for="appointment in appointments" :key="appointment._id">
            <td>{{ appointment.patientName }}</td>
            <td>{{ appointment.doctorName }}</td>
            <td>
              <div class="text-sm">
                <div class="font-semibold">{{ formatDate(appointment.date) }}</div>
                <div class="text-gray-600">{{ appointment.startTime }} - {{ appointment.endTime }}</div>
              </div>
            </td>
            <td>{{ getDuration(appointment.startTime, appointment.endTime) }}</td>
            <td>
              <div class="truncate max-w-xs text-gray-700 text-sm">
                {{ appointment.reason }}
              </div>
            </td>
            <td>
              <span :class="getStatusBadgeClass(appointment.status)" class="badge">
                {{ getStatusDisplay(appointment.status) }}
              </span>
            </td>
            <td>
              <div class="flex gap-2">
                <button
                  @click="handleEdit(appointment._id)"
                  class="btn btn-small bg-primary-500 text-white hover:bg-primary-600"
                  title="Edit appointment"
                >
                  ✏️
                </button>
                <button
                  @click="handleDelete(appointment._id)"
                  class="btn btn-small bg-danger-500 text-white hover:bg-danger-600"
                  title="Delete appointment"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Stats Section -->
    <div v-if="appointments.length > 0" class="grid grid-cols-3 gap-4 mt-6">
      <div class="card text-center">
        <div class="text-3xl font-bold text-primary-600">{{ store.appointmentsByStatus.scheduled }}</div>
        <div class="text-gray-600 text-sm mt-1">Scheduled</div>
      </div>
      <div class="card text-center">
        <div class="text-3xl font-bold text-success-500">{{ store.appointmentsByStatus.completed }}</div>
        <div class="text-gray-600 text-sm mt-1">Completed</div>
      </div>
      <div class="card text-center">
        <div class="text-3xl font-bold text-danger-500">{{ store.appointmentsByStatus.cancelled }}</div>
        <div class="text-gray-600 text-sm mt-1">Cancelled</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAppointmentStore } from '../stores/appointmentStore';
import {
  formatDateDisplay,
  getStatusBadgeClass,
  getStatusDisplay,
  formatDuration,
  getAppointmentDuration,
} from '../utils/dateUtils';

const emit = defineEmits(['new-appointment', 'edit-appointment']);

const store = useAppointmentStore();

const filters = ref({
  date: '',
  doctorName: '',
  status: '',
});

const appointments = computed(() => store.appointments);

const formatDate = (date) => formatDateDisplay(date);

const getDuration = (startTime, endTime) => {
  const minutes = getAppointmentDuration(startTime, endTime);
  return formatDuration(minutes);
};

onMounted(() => {
  loadAppointments();
});

const loadAppointments = async () => {
  try {
    const filterParams = {};
    if (filters.value.date) filterParams.date = filters.value.date;
    if (filters.value.doctorName) filterParams.doctorName = filters.value.doctorName;
    if (filters.value.status) filterParams.status = filters.value.status;

    await store.fetchAppointments(filterParams);
  } catch (error) {
    console.error('Failed to load appointments:', error);
  }
};

const handleFilterChange = () => {
  loadAppointments();
};

const handleNewAppointment = () => {
  emit('new-appointment');
};

const handleEdit = (appointmentId) => {
  emit('edit-appointment', appointmentId);
};

const handleDelete = async (appointmentId) => {
  if (confirm('Are you sure you want to delete this appointment?')) {
    try {
      await store.deleteAppointment(appointmentId);
      await loadAppointments();
    } catch (error) {
      console.error('Failed to delete appointment:', error);
    }
  }
};
</script>
