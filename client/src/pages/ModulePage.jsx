import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const show = (f, v) => {
  if (v && typeof v === 'object') return v.businessName || '';
  if (f.type === 'date') return v ? String(v).slice(0, 10) : '';
  return v ?? '';
};

// Generic CRUD page used for Add Business, Investment and Social Media Marketing.
export default function ModulePage({ title, endpoint, fields }) {
  const blank = Object.fromEntries(fields.map((f) => [f.name, f.default || '']));
  const [items, setItems] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState('');

  const load = () =>
    api(endpoint + (endpoint === '/businesses' ? '?mine=1' : '')).then(setItems).catch((e) => setErr(e.message));
  useEffect(() => {
    load();
    if (fields.some((f) => f.type === 'business')) api('/businesses').then(setBusinesses).catch(() => {});
  }, [endpoint]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api(editId ? `${endpoint}/${editId}` : endpoint, { method: editId ? 'PUT' : 'POST', body: form });
      setForm(blank);
      setEditId(null);
      load();
    } catch (e2) { setErr(e2.message); }
  };

  const edit = (it) => {
    setEditId(it._id);
    setForm(Object.fromEntries(fields.map((f) => {
      let v = it[f.name];
      if (v && typeof v === 'object') v = v._id;
      if (f.type === 'date' && v) v = String(v).slice(0, 10);
      return [f.name, v ?? ''];
    })));
  };

  const remove = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await api(`${endpoint}/${id}`, { method: 'DELETE' }); load(); } catch (e2) { setErr(e2.message); }
  };

  const input = (f) => {
    const common = { required: f.required, value: form[f.name], onChange: (e) => setForm({ ...form, [f.name]: e.target.value }) };
    if (f.type === 'textarea') return <textarea {...common} />;
    if (f.type === 'select')
      return <select {...common}>{f.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
    if (f.type === 'business')
      return (
        <select {...common}>
          <option value="">Select business…</option>
          {businesses.map((b) => <option key={b._id} value={b._id}>{b.businessName}</option>)}
        </select>
      );
    return <input type={f.type || 'text'} step={f.type === 'number' ? 'any' : undefined} {...common} />;
  };

  return (
    <>
      <form className="card" onSubmit={submit}>
        <h2>{title}{editId ? ' — edit' : ''}</h2>
        {err && <p className="error">{err}</p>}
        {fields.map((f) => <label key={f.name}>{f.label}{input(f)}</label>)}
        <button type="submit">{editId ? 'Save changes' : 'Submit'}</button>{' '}
        {editId && <button type="button" onClick={() => { setEditId(null); setForm(blank); }}>Cancel</button>}
      </form>

      <div className="card">
        <h3>Your records</h3>
        {items.length === 0 ? <p>None yet.</p> : (
          <table>
            <thead><tr>{fields.map((f) => <th key={f.name}>{f.label}</th>)}<th /></tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it._id}>
                  {fields.map((f, i) => (
                    <td key={f.name}>
                      {endpoint === '/businesses' && i === 0
                        ? <Link to={`/business/${it._id}`}>{show(f, it[f.name])}</Link>
                        : show(f, it[f.name])}
                    </td>
                  ))}
                  <td><button onClick={() => edit(it)}>Edit</button> <button className="danger" onClick={() => remove(it._id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
