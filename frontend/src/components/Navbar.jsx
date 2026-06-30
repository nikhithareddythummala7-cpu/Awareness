import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const studentLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/modules', label: 'Modules' },
  { to: '/simulation', label: 'Simulation' },
  { to: '/assessment', label: 'Assessment' },
  { to: '/challenge', label: 'Daily Challenge' },
  { to: '/badges', label: 'Badges' },
  { to: '/results', label: 'Results' },
  { to: '/certification', label: 'Certification' },
];

const adminLinks = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/students', label: 'Students' },
  { to: '/admin/performance', label: 'Performance' },
  { to: '/admin/assign', label: 'Assignments' },
  { to: '/admin/modules', label: 'Modules' },
  { to: '/admin/certificates', label: 'Certificates' },
  { to: '/admin/challenges', label: 'Challenges' },
  { to: '/admin/badges', label: 'Badges' },
  { to: '/admin/analytics', label: 'Analytics' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) =>
    location.pathname === path || (path === '/admin' && location.pathname.startsWith('/admin'))
      ? 'active'
      : '';

  const renderLinks = () => {
    if (!user) return null;
    const links = user.role === 'admin' ? adminLinks : studentLinks;
    return links.map((link) => (
      <li key={link.to}>
        <Link to={link.to} className={isActive(link.to)}>
          {link.label}
        </Link>
      </li>
    ));
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">
          <span className="brand-icon">🛡️</span>
          <span className="brand-name">CyberShield</span>
        </Link>
      </div>

      <ul className="navbar-links">
        {user ? (
          <>
            {renderLinks()}
            <li className="nav-role-badge">
              <span className={`role-badge ${user.role === 'admin' ? 'badge-admin' : 'badge-student'}`}>
                {user.role === 'admin' ? 'Admin' : 'Student'}
              </span>
            </li>
            <li className="nav-user">
              <span className="nav-username">{user.name}</span>
              <button onClick={handleLogout} className="btn-logout">Logout</button>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/login" className={isActive('/login')}>Login</Link>
            </li>
            <li>
              <Link to="/register" className="btn-nav-register">Get Started</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}
