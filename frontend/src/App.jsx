import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import { lazy, Suspense } from 'react';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return <BrowserRouter><AuthProvider><NavBar /><main><Routes>
    <Route path="/" element={<LoginPage />} />
    <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
    <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
    <Route path="/doctor" element={<ProtectedRoute role="doctor"><Suspense fallback={<p>Loading doctor tools…</p>}><DoctorPanel /></Suspense></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></main></AuthProvider></BrowserRouter>;
}
