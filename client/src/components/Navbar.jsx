import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Hide navbar on auth pages
  if (['/login', '/register'].includes(location.pathname)) return null;

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="nav-brand">
          <span className="nav-icon">🛡️</span>
          <span className="nav-title">CyberShield</span>
        </Link>
        <div className="nav-links">
          {user.role === 'admin' ? (
            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>
              Admin Panel
            </Link>
          ) : (
            <>
              <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                Dashboard
              </Link>
              <Link to="/submit-report" className={`nav-link ${location.pathname === '/submit-report' ? 'active' : ''}`}>
                New Report
              </Link>
            </>
          )}
        </div>
        <div className="nav-user">
          <span className="nav-user-name">{user.name}</span>
          <span className="nav-role-badge">{user.role}</span>
          <button onClick={handleLogout} className="btn btn-sm btn-outline nav-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
