<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <!-- Header -->
    <header class="bg-white shadow-md sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 py-6">
        <h1 class="text-3xl font-bold text-gray-800 flex items-center gap-3">
          🏥 Medical Appointments System
        </h1>
        <p class="text-gray-600 mt-1">Manage and schedule professional appointments with conflict detection</p>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column - Form -->
        <div class="lg:col-span-1">
          <div v-if="showForm" class="sticky top-20">
            <AppointmentForm
              :appointment-id="editingId"
              @success="handleFormSuccess"
              @cancel="handleFormCancel"
            />
          </div>
          <div v-else class="card sticky top-20">
            <button @click="showForm = true" class="btn btn-primary w-full mb-4">
              ➕ New Appointment
            </button>
            <div class="space-y-4">
              <div class="bg-blue-50 rounded-lg p-4 border-l-4 border-primary-600">
                <h3 class="font-semibold text-gray-800 mb-2">ℹ️ Quick Tips</h3>
                <ul class="text-sm text-gray-700 space-y-1">
                  <li>✓ Fill in all required fields (*)</li>
                  <li>✓ End time must be after start time</li>
                  <li>✓ System detects scheduling conflicts</li>
                  <li>✓ Consecutive appointments are allowed</li>
                  <li>✓ Use filters to find appointments</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column - List -->
        <div class="lg:col-span-2">
          <AppointmentList
            @new-appointment="handleNewAppointment"
            @edit-appointment="handleEditAppointment"
          />
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-gray-800 text-gray-300 py-6 mt-12">
      <div class="max-w-7xl mx-auto px-4 text-center">
        <p>© 2024 Medical Appointments System | Built with Vue 3, Express.js & MongoDB</p>
        <p class="text-sm mt-2 text-gray-400">API Status: <span class="text-green-400">✓ Running</span></p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import AppointmentList from '../components/AppointmentList.vue';
import AppointmentForm from '../components/AppointmentForm.vue';

const showForm = ref(false);
const editingId = ref(null);

const handleNewAppointment = () => {
  editingId.value = null;
  showForm.value = true;
};

const handleEditAppointment = (appointmentId) => {
  editingId.value = appointmentId;
  showForm.value = true;
};

const handleFormSuccess = () => {
  showForm.value = false;
  editingId.value = null;
};

const handleFormCancel = () => {
  showForm.value = false;
  editingId.value = null;
};
</script>
