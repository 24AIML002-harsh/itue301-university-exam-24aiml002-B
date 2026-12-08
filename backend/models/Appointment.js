import mongoose from 'mongoose';

export const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
export const visitTypes = ['in-person', 'video'];
export const visitStages = ['booked', 'checked-in', 'in-consultation', 'completed'];

const appointmentSchema = new mongoose.Schema({
  appointmentNo: { type: String, unique: true, required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true, set(value) {
    if (value == null) return value;
    const day = new Date(value);
    day.setUTCHours(0, 0, 0, 0);
    return day;
  } },
  timeSlot: { type: String, enum: timeSlots, required: true },
  visitType: { type: String, enum: visitTypes, default: 'in-person', required: true },
  fee: { type: Number, min: 0, required: true },
  status: { type: String, enum: [...visitStages, 'cancelled'], default: 'booked', required: true }
}, { timestamps: true, collection: 'Appointment' });

appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  unique: true,
  partialFilterExpression: { status: { $in: visitStages } }
});
appointmentSchema.index({ patientId: 1, date: -1 });

export default mongoose.model('Appointment', appointmentSchema);
