import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="container">
        <div className="d-flex justify-between align-center">
          <div className="logo">
            <Link to="/">
              <h1>LoanMaster</h1>
            </Link>
          </div>

          <nav className="nav">
            <ul className="d-flex" style={{ listStyle: 'none', gap: '20px' }}>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              
              {isAuthenticated ? (
                <>
                  <li><Link to={user.role === 'admin' ? '/admin' : '/customer'}>Dashboard</Link></li>
                  <li><Link to="/profile">Profile</Link></li>
                  <li>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li><Link to="/login">Login</Link></li>
                  <li><Link to="/register">Register</Link></li>
                </>
              )}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;