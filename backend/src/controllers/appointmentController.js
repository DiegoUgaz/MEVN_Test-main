const Appointment = require('../models/Appointment');
const { findConflicts } = require('../utils/conflictDetection');

/**
 * Create a new appointment
 * POST /api/appointments
 */
exports.createAppointment = async (req, res) => {
  try {
    const { patientName, doctorName, date, startTime, endTime, reason, status } = req.body;

    // Validate required fields
    if (!patientName || !doctorName || !date || !startTime || !endTime || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: patientName, doctorName, date, startTime, endTime, reason',
      });
    }

    // Create appointment object
    const newAppointment = {
      patientName,
      doctorName,
      date: new Date(date),
      startTime,
      endTime,
      reason,
      status: status || 'scheduled',
    };

    // Get all appointments to check conflicts
    const existingAppointments = await Appointment.find();

    // Check for conflicts
    const conflicts = findConflicts(existingAppointments, newAppointment);

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Appointment conflicts with existing appointments',
        conflicts: conflicts.map((apt) => ({
          _id: apt._id,
          patientName: apt.patientName,
          doctorName: apt.doctorName,
          date: apt.date,
          startTime: apt.startTime,
          endTime: apt.endTime,
          reason: apt.reason,
          status: apt.status,
        })),
      });
    }

    // Create and save appointment
    const appointment = new Appointment(newAppointment);
    await appointment.save();

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: appointment,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating appointment',
      error: error.message,
    });
  }
};

/**
 * Get all appointments with optional filters
 * GET /api/appointments
 * Query params: date, doctorName, status
 */
exports.getAppointments = async (req, res) => {
  try {
    const { date, doctorName, status } = req.query;

    // Build filter object
    let filter = {};

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);

      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);

      filter.date = {
        $gte: startDate,
        $lte: endDate,
      };
    }

    if (doctorName) {
      filter.doctorName = new RegExp(doctorName, 'i'); // Case-insensitive
    }

    if (status && ['scheduled', 'completed', 'cancelled'].includes(status)) {
      filter.status = status;
    }

    // Get appointments sorted by date and time
    const appointments = await Appointment.find(filter).sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      message: 'Appointments retrieved successfully',
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving appointments',
      error: error.message,
    });
  }
};

/**
 * Get a single appointment by ID
 * GET /api/appointments/:id
 */
exports.getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Appointment retrieved successfully',
      data: appointment,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error retrieving appointment',
      error: error.message,
    });
  }
};

/**
 * Update an appointment
 * PUT /api/appointments/:id
 */
exports.updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { patientName, doctorName, date, startTime, endTime, reason, status } = req.body;

    // Get existing appointment
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    // Prepare update object
    const updateData = {
      patientName: patientName || appointment.patientName,
      doctorName: doctorName || appointment.doctorName,
      date: date ? new Date(date) : appointment.date,
      startTime: startTime || appointment.startTime,
      endTime: endTime || appointment.endTime,
      reason: reason || appointment.reason,
      status: status || appointment.status,
    };

    // Check for conflicts (excluding current appointment)
    updateData._id = id;
    const existingAppointments = await Appointment.find();
    const conflicts = findConflicts(existingAppointments, updateData);

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Updated appointment would conflict with existing appointments',
        conflicts: conflicts.map((apt) => ({
          _id: apt._id,
          patientName: apt.patientName,
          doctorName: apt.doctorName,
          date: apt.date,
          startTime: apt.startTime,
          endTime: apt.endTime,
          reason: apt.reason,
          status: apt.status,
        })),
      });
    }

    // Update appointment
    const updatedAppointment = await Appointment.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully',
      data: updatedAppointment,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating appointment',
      error: error.message,
    });
  }
};

/**
 * Delete an appointment
 * DELETE /api/appointments/:id
 */
exports.deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByIdAndDelete(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Appointment deleted successfully',
      data: appointment,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error deleting appointment',
      error: error.message,
    });
  }
};

/**
 * Check for conflicts without creating an appointment
 * GET /api/appointments/conflicts/check
 * Query params: doctorName, date, startTime, endTime, excludeId (optional)
 */
exports.checkConflicts = async (req, res) => {
  try {
    const { doctorName, date, startTime, endTime, excludeId } = req.query;

    // Validate required query params
    if (!doctorName || !date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Missing required query parameters: doctorName, date, startTime, endTime',
      });
    }

    // Create a temporary appointment object for conflict checking
    const tempAppointment = {
      doctorName,
      date: new Date(date),
      startTime,
      endTime,
      _id: excludeId || null,
    };

    // Get all appointments
    const existingAppointments = await Appointment.find();

    // Find conflicts
    const conflicts = findConflicts(existingAppointments, tempAppointment);

    res.status(200).json({
      success: true,
      message: conflicts.length > 0 ? 'Conflicts found' : 'No conflicts found',
      hasConflicts: conflicts.length > 0,
      conflicts: conflicts.map((apt) => ({
        _id: apt._id,
        patientName: apt.patientName,
        doctorName: apt.doctorName,
        date: apt.date,
        startTime: apt.startTime,
        endTime: apt.endTime,
        reason: apt.reason,
        status: apt.status,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking conflicts',
      error: error.message,
    });
  }
};
