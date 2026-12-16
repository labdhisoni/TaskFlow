import { useEffect, useState, useCallback } from 'react';
import { api, tokenStore, setUnauthorizedHandler } from './api.js';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(!!tokenStore.get());
  const logout = useCallback(() => { tokenStore.clear(); setUser(null); }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) return;
    api.get('/auth/me').then((d) => setUser(d.user)).catch(logout).finally(() => setBooting(false));
  }, [logout]);

  if (booting) return <p className="center muted">Loading your workspace…</p>;
  if (!user) return <AuthPage onAuth={({ token, user }) => { tokenStore.set(token); setUser(user); }} />;
  return <Dashboard user={user} onLogout={logout} />;
}
