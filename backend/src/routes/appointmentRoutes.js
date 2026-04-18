const express = require('express');
const appointmentController = require('../controllers/appointmentController');

const router = express.Router();

// POST - Create new appointment
router.post('/', appointmentController.createAppointment);

// GET - Get all appointments (with optional filters)
router.get('/', appointmentController.getAppointments);

// GET - Check conflicts
router.get('/conflicts/check', appointmentController.checkConflicts);

// GET - Get single appointment by ID
router.get('/:id', appointmentController.getAppointmentById);

// PUT - Update appointment
router.put('/:id', appointmentController.updateAppointment);

// DELETE - Delete appointment
router.delete('/:id', appointmentController.deleteAppointment);

module.exports = router;
