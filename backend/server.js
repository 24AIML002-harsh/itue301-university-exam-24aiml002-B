import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/database.js';
import api from './routes/api.js';
import requestLogger from './middleware/requestLogger.js';
import { errorHandler } from './middleware/errors.js';
import './listeners/reminderListener.js';

const app = express();
app.use(requestLogger);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/v1', api);
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));
app.use(errorHandler);

try {
  if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET in backend/.env');
  await connectDatabase();
  const port = Number(process.env.PORT || 5000);
  app.listen(port, () => console.log('MediSlot API listening on port', port));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
