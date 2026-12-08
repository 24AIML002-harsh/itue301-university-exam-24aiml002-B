const colors = { booked: '#184d85', 'checked-in': '#00645e', 'in-consultation': '#994400', completed: '#276238', cancelled: '#586269' };

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const displayDate = date.slice(0, 10).split('-').reverse().join('/');
  return <article className="card"><span className="pill" style={{ backgroundColor: colors[status] }}>{status}</span>
    <h2>{doctorName}</h2><p>{displayDate} · {timeSlot}</p>
    <p>{visitType === 'video' ? <strong>VIDEO</strong> : 'In-person'} · ₹{fee}</p>
    <small>{appointmentNo}</small>
    {status === 'booked' && <button className="secondary" onClick={() => onCancel(appointmentNo)}>Cancel</button>}
  </article>;
}
