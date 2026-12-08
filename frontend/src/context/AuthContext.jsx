import { createContext, useContext, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('medislot')); } catch { return null; }
  });
  async function login(credentials) {
    const data = await api('/auth/login', { method: 'POST', body: credentials });
    sessionStorage.setItem('medislot', JSON.stringify(data));
    setSession(data);
    return data.user;
  }
  function logout() {
    sessionStorage.removeItem('medislot');
    setSession(null);
  }
  return <AuthContext.Provider value={{ user: session?.user, token: session?.token, role: session?.user?.role, login, logout }}>{children}</AuthContext.Provider>;
}
