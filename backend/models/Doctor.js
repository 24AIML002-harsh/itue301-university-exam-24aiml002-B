import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  consultationFee: { type: Number, required: true, min: 100, max: 5000 },
  isAvailable: { type: Boolean, required: true, default: true }
}, { timestamps: true, collection: 'Doctor' });

export default mongoose.model('Doctor', doctorSchema);
