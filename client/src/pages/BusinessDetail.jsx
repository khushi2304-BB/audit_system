import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function BusinessDetail() {
  const { id } = useParams();
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');

  // loading the business page records a view (server side)
  useEffect(() => { api('/businesses/' + id).then(setB).catch((e) => setErr(e.message)); }, [id]);

  if (err) return <p className="error">{err}</p>;
  if (!b) return <p>Loading…</p>;
  return (
    <div className="card">
      <h2>{b.businessName}</h2>
      <p>Category: {b.category}</p>
      <p>Registration / GST number: {b.registrationNumber || '-'}</p>
      <p>Address: {b.address || '-'}</p>
      <p>Description: {b.description || '-'}</p>
      <p>Owner: {b.owner ? <Link to={`/profile/${b.owner._id}`}>{b.owner.name}</Link> : '-'}</p>
    </div>
  );
}
