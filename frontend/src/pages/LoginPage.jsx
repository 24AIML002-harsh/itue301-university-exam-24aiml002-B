import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export default function LoginPage() {
  const { login, token, role } = useAuth();
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate replace to={role === 'doctor' ? '/doctor' : '/my-appointments'} />;
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true); setError('');
    try {
      if (register) await api('/auth/register', { method: 'POST', body: data });
      await login({ email: data.email, password: data.password });
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <section className="login"><h1>{register ? 'Create a patient account' : 'Sign in to MediSlot'}</h1>
    <p>Book a clinic visit and follow your appointments.</p><form onSubmit={submit}>
    {register && <><label>Full name<input required name="name" autoComplete="name" /></label>
      <label>Phone number<input required name="phone" type="tel" pattern="[0-9]{10}" title="Enter a 10-digit phone number" /></label></>}
    <label>Email<input required type="email" name="email" autoComplete="email" /></label>
    <label>Password<input required type="password" name="password" autoComplete={register ? 'new-password' : 'current-password'} /></label>
    {error && <p role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
    </form><button className="secondary" onClick={() => { setRegister(!register); setError(''); }}>{register ? 'Use an existing account' : 'Create a patient account'}</button></section>;
}
