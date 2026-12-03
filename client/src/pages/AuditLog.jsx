import { useEffect, useState } from 'react';
import { api } from '../api.js';

const MODULES = ['User', 'Business', 'Investment', 'Views', 'SocialMedia'];
const ACTIONS = ['create', 'update', 'delete', 'login', 'login_failed', 'logout'];
const json = (v) => (v == null ? '—' : JSON.stringify(v, null, 1));

export default function AuditLog() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ user: '', from: '', to: '', module: '', action: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ logs: [], pages: 1, total: 0 });
  const [err, setErr] = useState('');

  useEffect(() => { api('/users').then(setUsers).catch((e) => setErr(e.message)); }, []);

  const load = (pg = page, f = filters) => {
    const qs = new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)), page: pg });
    api('/audit?' + qs).then(setData).catch((e) => setErr(e.message));
  };
  useEffect(() => { load(); }, [page]);

  const apply = (e) => { e.preventDefault(); setPage(1); load(1); };
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <>
      <form className="card filters" onSubmit={apply}>
        <h2>Audit Log</h2>
        <label>User
          <select value={filters.user} onChange={set('user')}>
            <option value="">All</option>
            {users.map((u) => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
          </select>
        </label>
        <label>From<input type="date" value={filters.from} onChange={set('from')} /></label>
        <label>To<input type="date" value={filters.to} onChange={set('to')} /></label>
        <label>Module
          <select value={filters.module} onChange={set('module')}>
            <option value="">All</option>
            {MODULES.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label>Action
          <select value={filters.action} onChange={set('action')}>
            <option value="">All</option>
            {ACTIONS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <button type="submit">Filter</button>
      </form>

      {err && <p className="error">{err}</p>}
      <div className="card">
        <table>
          <thead><tr><th>Time</th><th>User</th><th>Module</th><th>Action</th><th>Record</th><th>Old value</th><th>New value</th><th>IP</th></tr></thead>
          <tbody>
            {data.logs.map((l) => (
              <tr key={l._id}>
                <td>{new Date(l.timestamp).toLocaleString()}</td>
                <td>{l.userId ? `${l.userId.name}` : 'anonymous'}</td>
                <td>{l.module}</td>
                <td>{l.action}</td>
                <td className="mono">{l.entityId || '—'}</td>
                <td><pre>{json(l.oldValue)}</pre></td>
                <td><pre>{json(l.newValue)}</pre></td>
                <td>{l.ipAddress}</td>
              </tr>
            ))}
            {data.logs.length === 0 && <tr><td colSpan="8">No entries.</td></tr>}
          </tbody>
        </table>
        <p>
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>{' '}
          Page {data.page || 1} of {data.pages} ({data.total} entries){' '}
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </p>
      </div>
    </>
  );
}
