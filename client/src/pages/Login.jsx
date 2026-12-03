import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(f.email, f.password);
      nav('/');
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>Login</h2>
      {err && <p className="error">{err}</p>}
      <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password<input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      <button type="submit">Login</button>
    </form>
  );
}
