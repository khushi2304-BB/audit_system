import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Profile from './pages/Profile.jsx';
import BusinessDetail from './pages/BusinessDetail.jsx';
import ModulePage from './pages/ModulePage.jsx';
import AuditLog from './pages/AuditLog.jsx';

const STATUS_INV = ['pending', 'approved', 'rejected'];
const PLATFORMS = ['Instagram', 'Facebook', 'LinkedIn', 'X', 'YouTube'];

const businessCfg = {
  title: 'Add Business',
  endpoint: '/businesses',
  fields: [
    { name: 'businessName', label: 'Business name', required: true },
    { name: 'category', label: 'Category', required: true },
    { name: 'registrationNumber', label: 'Registration / GST number' },
    { name: 'address', label: 'Address' },
    { name: 'description', label: 'Description', type: 'textarea' },
  ],
};
const investmentCfg = {
  title: 'Investment',
  endpoint: '/investments',
  fields: [
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'currency', label: 'Currency', required: true },
    { name: 'business', label: 'Business', type: 'business', required: true },
    { name: 'date', label: 'Date', type: 'date', required: true },
    { name: 'status', label: 'Status', type: 'select', options: STATUS_INV, default: 'pending' },
  ],
};
const smmCfg = {
  title: 'Social Media Marketing',
  endpoint: '/social-media',
  fields: [
    { name: 'platform', label: 'Platform', type: 'select', options: PLATFORMS, required: true },
    { name: 'campaignName', label: 'Campaign name', required: true },
    { name: 'business', label: 'Business', type: 'business', required: true },
    { name: 'budget', label: 'Budget', type: 'number', required: true },
    { name: 'startDate', label: 'Start date', type: 'date', required: true },
    { name: 'endDate', label: 'End date', type: 'date', required: true },
    { name: 'status', label: 'Status', type: 'select', options: ['planned', 'active', 'completed'], default: 'planned' },
  ],
};

function Private({ children, admin }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (admin && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <nav>
        <strong>Audit System</strong>
        {user ? (
          <>
            <Link to="/">My Profile</Link>
            <Link to="/business">Add Business</Link>
            <Link to="/investments">Investment</Link>
            <Link to="/marketing">Social Media Marketing</Link>
            {user.role === 'admin' && <Link to="/admin/audit">Audit Log</Link>}
            <span className="spacer" />
            <span>{user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <span className="spacer" />
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign up</Link>
          </>
        )}
      </nav>
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={user ? <Navigate to={`/profile/${user.id}`} /> : <Navigate to="/login" />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/business/:id" element={<BusinessDetail />} />
          <Route path="/business" element={<Private><ModulePage {...businessCfg} /></Private>} />
          <Route path="/investments" element={<Private><ModulePage {...investmentCfg} /></Private>} />
          <Route path="/marketing" element={<Private><ModulePage {...smmCfg} /></Private>} />
          <Route path="/admin/audit" element={<Private admin><AuditLog /></Private>} />
        </Routes>
      </main>
    </>
  );
}
