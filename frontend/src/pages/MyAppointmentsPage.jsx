import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import { api } from '../api/client';

function Filter({ label, value, options, change }) {
  return <label>{label}<select value={value} onChange={e => change(e.target.value)}>
    {['All', ...options].map(option => <option key={option}>{option}</option>)}</select></label>;
}

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  useEffect(() => {
    const controller = new AbortController();
    api('/appointments/my', { token, signal: controller.signal }).then(setAppointments).catch(e => {
      if (controller.signal.aborted) return;
      if (e.status === 401) logout();
      else setError('Unable to load your appointments. Please try again.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token]);
  async function cancel(number) {
    const entry = appointments.find(a => a.appointmentNo === number);
    try {
      const updated = await api('/appointments/' + entry._id + '/cancel', { token, method: 'PATCH' });
      setAppointments(list => list.map(a => a._id === updated._id ? updated : a)); setNotice('Appointment cancelled.');
    } catch (e) { if (e.status === 401) logout(); else setNotice(e.message); }
  }
  const visible = appointments.filter(a => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type));
  return <><h1>My appointments</h1><div className="filters">
    <Filter label="Status" value={status} change={setStatus} options={['booked','checked-in','in-consultation','completed','cancelled']} />
    <Filter label="Visit type" value={type} change={setType} options={['in-person','video']} /></div>
    <p role="status">{notice}</p>{loading ? <p>Loading appointments…</p> : error ? <p role="alert">{error}</p> :
    visible.length ? <div className="cards">{visible.map(a => <AppointmentCard key={a._id} {...a} doctorName={a.doctorId.name} onCancel={cancel} />)}</div> :
    appointments.length ? <p>No appointments match these filters.</p> : <p>No appointments yet. <Link to="/book">Book your first visit</Link></p>}</>;
}
