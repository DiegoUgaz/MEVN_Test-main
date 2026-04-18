<template>
  <div v-if="show" class="mb-6 bg-danger-50 border-2 border-danger-600 rounded-lg p-4">
    <div class="flex items-start gap-3">
      <div class="flex-shrink-0">
        <svg
          class="h-6 w-6 text-danger-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4v2m0 0v2m0-2v-2m0 0h2m-2 0h-2m9-4a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <div class="flex-1">
        <h3 class="text-lg font-semibold text-danger-600 mb-2">
          ⚠️ Scheduling Conflict Detected
        </h3>
        <p class="text-danger-600 mb-4">
          The appointment you're trying to schedule conflicts with the following existing
          appointments:
        </p>

        <div class="bg-white rounded p-3 mb-4 border border-danger-200">
          <div v-for="conflict in conflicts" :key="conflict._id" class="mb-3 pb-3 border-b border-gray-200 last:border-b-0 last:mb-0 last:pb-0">
            <div class="flex justify-between items-start mb-1">
              <span class="font-semibold text-gray-800">{{ conflict.doctorName }}</span>
              <span class="text-sm text-gray-600">{{ conflict.startTime }} - {{ conflict.endTime }}</span>
            </div>
            <p class="text-sm text-gray-700">
              👤 Patient: <span class="font-medium">{{ conflict.patientName }}</span>
            </p>
            <p class="text-sm text-gray-700">
              📋 Reason: <span class="font-medium">{{ conflict.reason }}</span>
            </p>
            <p class="text-sm text-gray-600 mt-1">
              Status: <span :class="getStatusClass(conflict.status)" class="badge">{{
                getStatusDisplay(conflict.status)
              }}</span>
            </p>
          </div>
        </div>

        <div class="flex gap-3">
          <button @click="handleClose" class="btn btn-secondary btn-small">
            Close
          </button>
          <button @click="handleViewSchedule" class="btn btn-primary btn-small">
            View Full Schedule
          </button>
        </div>
      </div>
      <button
        @click="handleClose"
        class="flex-shrink-0 text-danger-600 hover:text-danger-700"
      >
        <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clip-rule="evenodd"
          />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { getStatusBadgeClass, getStatusDisplay } from '../utils/dateUtils';

const props = defineProps({
  conflicts: {
    type: Array,
    default: () => [],
  },
  hasConflicts: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'view-schedule']);

const show = computed(() => props.hasConflicts && props.conflicts.length > 0);

const handleClose = () => {
  emit('close');
};

const handleViewSchedule = () => {
  emit('view-schedule');
};

const getStatusClass = (status) => {
  return getStatusBadgeClass(status);
};
</script>
