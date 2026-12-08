import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import NodeCache from 'node-cache';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Appointment, { visitStages } from '../models/Appointment.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import validateAppointment from '../middleware/validateAppointment.js';
import { fail } from '../middleware/errors.js';
import events from '../events/appointmentEvents.js';

const router = Router();
const patient = [authGuard, authorize('patient')];
const doctor = [authGuard, authorize('doctor')];
const cache = new NodeCache({ stdTTL: 60 });
const doctorKey = 'doctors:all';
let directoryVersion = 0;

router.post('/auth/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) fail(400, 'Enter a password of up to 72 bytes.');
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 12), role: 'patient' });
  res.status(201).json({ id: user.id, name: user.name, role: user.role });
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') fail(400, 'Enter your email and password.');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) fail(401, 'Incorrect email or password.');
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
});

router.get('/doctors', async (req, res) => {
  const cached = cache.get(doctorKey);
  if (cached) return res.set('X-Cache', 'HIT').json(cached);
  const version = directoryVersion;
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  // A concurrent availability update may have invalidated this read.
  if (version === directoryVersion) cache.set(doctorKey, doctors);
  res.set('X-Cache', 'MISS').json(doctors);
});

router.patch('/doctors/:id', ...doctor, async (req, res) => {
  if (req.params.id !== req.user.id) fail(403, 'Only your own availability can be updated.');
  const { isAvailable } = req.body || {};
  if (typeof isAvailable !== 'boolean') fail(400, 'Provide a Boolean isAvailable value.');
  const updated = await Doctor.findByIdAndUpdate(req.params.id, { isAvailable }, { new: true });
  if (!updated) fail(404, 'Doctor not found.');
  directoryVersion++;
  cache.del(doctorKey);
  res.json(updated);
});

router.post('/appointments', ...patient, validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.booking;
  const profile = await Doctor.findById(doctorId);
  if (!profile?.isAvailable) fail(400, 'This doctor is unavailable.');
  const fee = visitType === 'video' ? Math.round(profile.consultationFee * 0.8) : profile.consultationFee;
  let appointment;
  try {
    appointment = await Appointment.create({ doctorId, date, timeSlot, visitType, fee,
      appointmentNo: 'MS-' + randomUUID(), patientId: req.user.id });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.timeSlot) fail(409, 'This time slot is already booked.');
    throw error;
  }
  events.emit('appointment-booked', { appointmentNo: appointment.appointmentNo, doctorName: profile.name, date, timeSlot });
  res.status(201).json(appointment);
});

router.get('/appointments/doctor', ...doctor, async (req, res) => {
  const visits = await Appointment.find({ doctorId: req.user.id })
    .sort({ date: -1, timeSlot: 1 })
    .select('appointmentNo patientId date timeSlot visitType status fee')
    .populate('patientId', 'name');
  res.json(visits);
});

router.get('/appointments/my', ...patient, async (req, res) => {
  res.json(await Appointment.find({ patientId: req.user.id }).sort({ date: -1 }).populate('doctorId', 'name specialization'));
});

router.patch('/appointments/:id/cancel', ...patient, async (req, res) => {
  const entry = await Appointment.findById(req.params.id);
  if (!entry) fail(404, 'Appointment not found.');
  if (!entry.patientId.equals(req.user.id)) fail(403, 'You can cancel only your own appointment.');
  const updated = await Appointment.findOneAndUpdate({ _id: entry.id, status: 'booked', patientId: req.user.id },
    { status: 'cancelled' }, { new: true }).populate('doctorId', 'name specialization');
  if (!updated) fail(400, 'Only booked appointments can be cancelled.');
  res.json(updated);
});

router.patch('/appointments/:id/status', ...doctor, async (req, res) => {
  const { status } = req.body || {};
  const stage = visitStages.indexOf(status);
  if (stage < 1) fail(400, 'Choose the next visit stage.');
  const entry = await Appointment.findById(req.params.id);
  if (!entry) fail(404, 'Appointment not found.');
  if (!entry.doctorId.equals(req.user.id)) fail(403, 'This appointment belongs to another doctor.');
  const updated = await Appointment.findOneAndUpdate({ _id: entry.id, doctorId: req.user.id, status: visitStages[stage - 1] },
    { status }, { new: true });
  if (!updated) fail(400, 'Visits must advance one stage at a time.');
  res.json(updated);
});

export default router;
