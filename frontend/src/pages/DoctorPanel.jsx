import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const [visits, setVisits] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/appointments/doctor', { token, signal: controller.signal })
      .then(setVisits)
      .catch(err => {
        if (controller.signal.aborted) return;
        if (err.status === 401) logout();
        else setError('Unable to load your appointments. Please refresh to try again.');
      });
    return () => controller.abort();
  }, [token]);

  return <>
    <h1>Doctor panel</h1>
    <h2>Your appointments</h2>
    {error ? <p role="alert">{error}</p> : !visits ? <p role="status">Loading appointments…</p> :
      visits.length === 0 ? <p>No appointments have been booked with you yet.</p> :
      <div className="cards">{visits.map(visit => <article className="card" key={visit._id}>
        <h3>{visit.patientId?.name || 'Patient'}</h3>
        <p>{visit.date.slice(0, 10).split('-').reverse().join('/')} · {visit.timeSlot}</p>
        <p>{visit.visitType} · ₹{visit.fee}</p>
        <p>Status: {visit.status}</p>
        <small>{visit.appointmentNo}</small>
      </article>)}</div>}
  </>;
}
