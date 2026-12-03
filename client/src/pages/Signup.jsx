import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', linkedin: '', website: '', whatsapp: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await signup(f);
      nav('/');
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>Sign up</h2>
      {err && <p className="error">{err}</p>}
      <label>Name<input required value={f.name} onChange={set('name')} /></label>
      <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
      <label>Password<input type="password" required minLength={6} value={f.password} onChange={set('password')} /></label>
      <label>LinkedIn profile<input value={f.linkedin} onChange={set('linkedin')} /></label>
      <label>Personal / business website<input value={f.website} onChange={set('website')} /></label>
      <label>WhatsApp number<input value={f.whatsapp} onChange={set('whatsapp')} /></label>
      <button type="submit">Create account</button>
    </form>
  );
}
