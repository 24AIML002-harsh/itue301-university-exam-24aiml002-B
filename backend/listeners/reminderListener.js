import { setTimeout as delay } from 'node:timers/promises';
import events from '../events/appointmentEvents.js';

events.on('appointment-booked', async booking => {
  try {
    console.log('[REMINDER] start', new Date().toISOString(), booking.appointmentNo);
    await delay(2000);
    console.log('[REMINDER] done', new Date().toISOString(), booking.appointmentNo);
  } catch (error) {
    console.error('[REMINDER] failed', booking.appointmentNo, error.message);
  }
});
