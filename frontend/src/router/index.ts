import { createRouter, createWebHistory } from 'vue-router'
import AppointmentsView from '../views/AppointmentsView.vue'

const routes = [
  {
    path: '/',
    name: 'Appointments',
    component: AppointmentsView,
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
