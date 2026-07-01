import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">⬡</span>
          <span>HireHive</span>
        </Link>

        <div className="navbar-links">
          <Link to="/jobs" className={`nav-link ${isActive('/jobs') ? 'active' : ''}`}>Browse Jobs</Link>
          {user?.role === 'employer' && (
            <>
              <Link to="/employer/post-job" className={`nav-link ${isActive('/employer/post-job') ? 'active' : ''}`}>Post a Job</Link>
              <Link to="/employer/dashboard" className={`nav-link ${isActive('/employer/dashboard') ? 'active' : ''}`}>Dashboard</Link>
            </>
          )}
          {user?.role === 'seeker' && (
            <>
              <Link to="/seeker/saved" className={`nav-link ${isActive('/seeker/saved') ? 'active' : ''}`}>Saved</Link>
              <Link to="/seeker/applications" className={`nav-link ${isActive('/seeker/applications') ? 'active' : ''}`}>My Applications</Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu">
              <button className="user-avatar" onClick={() => setMenuOpen(!menuOpen)}>
                <span className="avatar-initials">
                  {user.username?.slice(0, 2).toUpperCase()}
                </span>
                <span className="user-name">{user.username}</span>
                <span className="caret">▾</span>
              </button>
              {menuOpen && (
                <div className="dropdown">
                  <div className="dropdown-header">
                    <div className="dropdown-email">{user.email}</div>
                    <span className={`badge badge-${user.role === 'employer' ? 'primary' : 'success'}`}>
                      {user.role === 'employer' ? 'Employer' : 'Job Seeker'}
                    </span>
                  </div>
                  <Link to="/profile" className="dropdown-item" onClick={() => setMenuOpen(false)}>Profile</Link>
                  <button className="dropdown-item danger" onClick={handleLogout}>Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
