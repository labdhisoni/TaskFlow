import { useState } from 'react';
import { api } from '../api.js';

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form;
      onAuth(await api.post(`/auth/${mode === 'login' ? 'login' : 'register'}`, payload));
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return (
    <main className="auth">
      <form className="panel auth-card" onSubmit={submit}>
        <h1>{mode === 'login' ? 'Sign in to TaskFlow' : 'Create your TaskFlow account'}</h1>
        {mode === 'register' && (<label>Name<input value={form.name} onChange={set('name')} required minLength={2} autoComplete="name" /></label>)}
        <label>Email<input type="email" value={form.email} onChange={set('email')} required autoComplete="email" /></label>
        <label>Password<input type="password" value={form.password} onChange={set('password')} required minLength={mode === 'register' ? 8 : 1}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          {mode === 'register' && <small className="muted">At least 8 characters</small>}</label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        <button type="button" className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
          {mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'}
        </button>
      </form>
    </main>
  );
}
