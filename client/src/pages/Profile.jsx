import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const d = (v) => (v ? String(v).slice(0, 10) : '');

export default function Profile() {
  const { id } = useParams();
  const { user, logout } = useAuth();
  const [p, setP] = useState(null);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');

  // loading the profile page records a view (server side)
  const load = () => api('/users/' + id).then(setP).catch((e) => setErr(e.message));
  useEffect(() => { setP(null); load(); }, [id]);

  if (err) return <p className="error">{err}</p>;
  if (!p) return <p>Loading…</p>;

  const save = async (e) => {
    e.preventDefault();
    try {
      await api('/users/' + id, { method: 'PUT', body: form });
      setForm(null);
      load();
    } catch (e2) { setErr(e2.message); }
  };
  const remove = async () => {
    if (!confirm('Delete your account?')) return;
    await api('/users/' + id, { method: 'DELETE' });
    logout();
  };

  return (
    <>
      <div className="card">
        <h2>{p.name}</h2>
        {p.email && <p>Email: {p.email}</p>}
        <p>LinkedIn: {p.linkedin || '-'}</p>
        <p>Website: {p.website || '-'}</p>
        <p>WhatsApp: {p.whatsapp || '-'}</p>
        {p.own && user?.id === id && !form && (
          <>
            <button onClick={() => setForm({ name: p.name, linkedin: p.linkedin || '', website: p.website || '', whatsapp: p.whatsapp || '' })}>Edit profile</button>{' '}
            <button className="danger" onClick={remove}>Delete account</button>
          </>
        )}
        {form && (
          <form onSubmit={save}>
            {['name', 'linkedin', 'website', 'whatsapp'].map((k) => (
              <label key={k}>{k}<input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>
            ))}
            <button type="submit">Save</button> <button type="button" onClick={() => setForm(null)}>Cancel</button>
          </form>
        )}
      </div>

      {p.own && (
        <>
          <div className="card">
            <h3>Businesses</h3>
            {p.businesses.length === 0 ? <p>None yet.</p> : (
              <table><thead><tr><th>Name</th><th>Category</th></tr></thead><tbody>
                {p.businesses.map((b) => (
                  <tr key={b._id}><td><Link to={`/business/${b._id}`}>{b.businessName}</Link></td><td>{b.category}</td></tr>
                ))}
              </tbody></table>
            )}
          </div>
          <div className="card">
            <h3>Investments</h3>
            {p.investments.length === 0 ? <p>None yet.</p> : (
              <table><thead><tr><th>Business</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>
                {p.investments.map((i) => (
                  <tr key={i._id}><td>{i.business?.businessName}</td><td>{i.amount} {i.currency}</td><td>{d(i.date)}</td><td>{i.status}</td></tr>
                ))}
              </tbody></table>
            )}
          </div>
          <div className="card">
            <h3>Social Media Marketing campaigns</h3>
            {p.campaigns.length === 0 ? <p>None yet.</p> : (
              <table><thead><tr><th>Campaign</th><th>Platform</th><th>Business</th><th>Budget</th><th>Dates</th><th>Status</th></tr></thead><tbody>
                {p.campaigns.map((c) => (
                  <tr key={c._id}><td>{c.campaignName}</td><td>{c.platform}</td><td>{c.business?.businessName}</td><td>{c.budget}</td><td>{d(c.startDate)} → {d(c.endDate)}</td><td>{c.status}</td></tr>
                ))}
              </tbody></table>
            )}
          </div>
        </>
      )}
    </>
  );
}
