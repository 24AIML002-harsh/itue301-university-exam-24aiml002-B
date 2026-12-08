import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorId, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setSlot] = useState('');
  const [visitType, setType] = useState('in-person');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api('/doctors', { signal: controller.signal }).then(setDoctors).catch(e => {
      if (!controller.signal.aborted) setMessage(e.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const selected = doctors.find(d => d._id === doctorId);
  const fee = selected && (visitType === 'video' ? Math.round(selected.consultationFee * 0.8) : selected.consultationFee);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const result = await api('/appointments', { token, method: 'POST', body: { doctorId, date, timeSlot, visitType } });
      setMessage('Appointment booked. Your number is ' + result.appointmentNo);
    } catch (e) { if (e.status === 401) logout(); else setMessage(e.message); }
    finally { setBusy(false); }
  }
  return <><h1>Book a visit</h1>{loading ? <p>Loading doctors…</p> : <form onSubmit={submit}>
    <label>Doctor<select required value={doctorId} onChange={e => setDoctor(e.target.value)}><option value="">Select a doctor</option>
      {doctors.map(d => <option key={d._id} value={d._id} disabled={!d.isAvailable}>{d.name} · {d.specialization}{!d.isAvailable && ' (unavailable)'}</option>)}</select></label>
    <label>Date<input required type="date" min={new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })} value={date} onChange={e => setDate(e.target.value)} /></label>
    <label>Time slot<select required value={timeSlot} onChange={e => setSlot(e.target.value)}><option value="">Select a time</option>{slots.map(s => <option key={s}>{s}</option>)}</select></label>
    <label>Visit type<select value={visitType} onChange={e => setType(e.target.value)}><option value="in-person">In-person</option><option value="video">Video</option></select></label>
    <strong>Payable fee: {selected ? '₹' + fee : '—'}</strong><button disabled={busy}>{busy ? 'Booking…' : 'Book appointment'}</button>
  </form>}<p role="status">{message}</p></>;
}
