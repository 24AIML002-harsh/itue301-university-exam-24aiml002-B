import mongoose from 'mongoose';
import { timeSlots, visitTypes } from '../models/Appointment.js';

export default function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  const day = new Date(date + 'T00:00:00Z');
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  if (!mongoose.isObjectIdOrHexString(doctorId) || typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(day.getTime()) ||
      day.toISOString().slice(0, 10) !== date || date < today ||
      !timeSlots.includes(timeSlot) || !visitTypes.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Choose a valid doctor, date, time slot and visit type.' });
  }
  req.booking = { doctorId, date: day, timeSlot, visitType };
  next();
}
