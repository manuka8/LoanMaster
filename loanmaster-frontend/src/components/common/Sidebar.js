import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: '📊' },
    { to: '/admin/loan-types', label: 'Loan Types', icon: '📋' },
    { to: '/admin/loan-templates', label: 'Loan Templates', icon: '📄' },
    { to: '/admin/applications', label: 'Applications', icon: '📝' },
    { to: '/admin/loan-accounts', label: 'Loan Accounts', icon: '💰' },
    { to: '/admin/users', label: 'Users', icon: '👥' },
    { to: '/admin/profile', label: 'Profile', icon: '👤' },
  ];

  const customerLinks = [
    { to: '/customer', label: 'Dashboard', icon: '📊' },
    { to: '/customer/apply-loan', label: 'Apply for Loan', icon: '📝' },
    { to: '/customer/my-applications', label: 'My Applications', icon: '📋' },
    { to: '/customer/my-loans', label: 'My Loans', icon: '💰' },
    { to: '/customer/installments', label: 'Installments', icon: '📅' },
    { to: '/customer/payments', label: 'Payments', icon: '💳' },
    { to: '/customer/profile', label: 'Profile', icon: '👤' },
  ];

  const links = user?.role === 'admin' ? adminLinks : customerLinks;

  return (
    <div className="sidebar">
      <div className="sidebar-header p-3">
        <h3>{user?.firstName}'s Dashboard</h3>
        <p className="text-muted">{user?.role === 'admin' ? 'Administrator' : 'Customer'}</p>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink 
                to={link.to} 
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                <span className="nav-icon">{link.icon}</span>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;