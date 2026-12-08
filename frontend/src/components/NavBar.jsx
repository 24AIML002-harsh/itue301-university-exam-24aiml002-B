import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  return <header><Link className="brand" to="/">MediSlot</Link><nav>{token && <>
    {role === 'patient' && <><Link to="/book">Book a visit</Link><Link to="/my-appointments">My appointments</Link></>}
    {role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
    <button className="secondary" onClick={logout}>Sign out</button>
  </>}</nav></header>;
}
