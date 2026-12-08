import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';

const doctors = [
  ['01', 'Dr. Asha Shah', 'General Medicine', 500, true],
  ['02', 'Dr. Neel Patel', 'Dermatology', 750, true],
  ['03', 'Dr. Mira Desai', 'Cardiology', 1000, false]
];

try {
  const { SEED_DOCTOR_EMAIL, SEED_DOCTOR_PASSWORD } = process.env;
  if (!SEED_DOCTOR_EMAIL || !SEED_DOCTOR_PASSWORD) {
    throw new Error('Set SEED_DOCTOR_EMAIL and SEED_DOCTOR_PASSWORD in backend/.env');
  }
  await connectDatabase();
  for (const [suffix, name, specialization, consultationFee, isAvailable] of doctors) {
    const _id = new mongoose.Types.ObjectId('64a0000000000000000000' + suffix);
    const record = new Doctor({ _id, name, specialization, consultationFee, isAvailable });
    await record.validate();
    await Doctor.updateOne({ _id }, { $setOnInsert: record.toObject() }, { upsert: true });
  }
  const account = new User({
    _id: '64a000000000000000000001', name: doctors[0][1], email: SEED_DOCTOR_EMAIL,
    password: await bcrypt.hash(SEED_DOCTOR_PASSWORD, 12), phone: '9000000000', role: 'doctor'
  });
  await account.validate();
  await User.updateOne({ _id: account._id, email: account.email, role: 'doctor' },
    { $setOnInsert: account.toObject() }, { upsert: true });
  console.log('Doctor directory and doctor login are ready.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
