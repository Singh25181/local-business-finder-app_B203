import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, Home, Map, LayoutDashboard, Menu, X, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar" id="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">
            <MapPin size={18} />
          </div>
          <span>Local<span className="gradient-text">Biz</span></span>
        </Link>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} id="hamburger-btn">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link
            to="/"
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
            id="nav-home"
          >
            <Home size={16} /> Home
          </Link>
          <Link
            to="/map"
            className={`nav-link ${isActive('/map') ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
            id="nav-map"
          >
            <Map size={16} /> Map Search
          </Link>

          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
              id="nav-admin"
            >
              <LayoutDashboard size={16} /> Dashboard
            </Link>
          )}

          <div className="nav-auth">
            {user ? (
              <>
                <span className="nav-link" style={{ cursor: 'default', color: 'var(--primary)' }}>
                  {user.name}
                </span>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout} id="logout-btn">
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMenuOpen(false)}
                  id="login-btn"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                  onClick={() => setMenuOpen(false)}
                  id="register-btn"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
