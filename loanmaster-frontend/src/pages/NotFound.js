import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container">
      <div className="text-center" style={{ padding: '100px 0' }}>
        <h1 style={{ fontSize: '5rem', color: '#dc3545' }}>404</h1>
        <h2 className="mb-4">Page Not Found</h2>
        <p className="mb-4">
          The page you are looking for might have been removed, had its name changed, 
          or is temporarily unavailable.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">
            Go to Homepage
          </Link>
          <button 
            onClick={() => window.history.back()} 
            className="btn btn-secondary"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;