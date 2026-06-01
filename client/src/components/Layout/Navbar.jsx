import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isLanding = pathname === '/' && !user;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`navbar ${isLanding ? 'navbar-transparent' : ''}`}>
      <Link to={user ? '/feed' : '/'} className="brand">
        <span className="brand-dot" />
        InfoHub
      </Link>
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/feed" className={`nav-link ${pathname === '/feed' ? 'active' : ''}`}>Feed</Link>
            <Link to="/explore" className={`nav-link ${pathname === '/explore' ? 'active' : ''}`}>Explore</Link>
            <span className="nav-divider" />
            <Link to="/profile" className={`nav-profile ${pathname === '/profile' ? 'active' : ''}`}>
              <span className="nav-avatar">{user.username[0].toUpperCase()}</span>
              {user.username}
            </Link>
            <button onClick={handleLogout} className="btn-ghost">Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Sign in</Link>
            <Link to="/register" className="btn-nav-cta">Get started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
