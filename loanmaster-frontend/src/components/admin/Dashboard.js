import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../common/Sidebar';
import { loanService } from '../../services/loanService';
import { authService } from '../../services/authService';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalApplications: 0,
    totalLoans: 0,
    totalRevenue: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [overdueLoans, setOverdueLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [
        usersRes,
        appsRes,
        loansRes,
        overdueRes
      ] = await Promise.all([
        authService.getAllUsers(),
        loanService.getLoanApplications(),
        loanService.getLoanAccounts(),
        loanService.getOverdueInstallments()
      ]);

      setStats({
        totalUsers: usersRes.data.length,
        totalApplications: appsRes.data.length,
        totalLoans: loansRes.data.length,
        totalRevenue: loansRes.data.reduce((sum, loan) => sum + loan.principalAmount, 0)
      });

      setRecentApplications(appsRes.data.slice(0, 5));
      setOverdueLoans(overdueRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <div className="content-area">
        <h1 className="mb-4">Admin Dashboard</h1>
        
        {/* Stats Cards */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-title">Total Users</div>
            <div className="card-value">{stats.totalUsers}</div>
            <Link to="/admin/users" className="btn btn-sm btn-primary">View All</Link>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Total Applications</div>
            <div className="card-value">{stats.totalApplications}</div>
            <Link to="/admin/applications" className="btn btn-sm btn-primary">View All</Link>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Active Loans</div>
            <div className="card-value">{stats.totalLoans}</div>
            <Link to="/admin/loan-accounts" className="btn btn-sm btn-primary">View All</Link>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Total Revenue</div>
            <div className="card-value">${stats.totalRevenue.toLocaleString()}</div>
            <div className="card-change">+12.5% from last month</div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="table-container mt-4">
          <div className="table-header">
            <h3 className="table-title">Recent Applications</h3>
            <Link to="/admin/applications" className="btn btn-primary">View All</Link>
          </div>
          
          <table className="table">
            <thead>
              <tr>
                <th>Application #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentApplications.map((app) => (
                <tr key={app._id}>
                  <td>{app.applicationNumber}</td>
                  <td>{app.customer?.firstName} {app.customer?.lastName}</td>
                  <td>${app.requestedAmount?.toLocaleString()}</td>
                  <td>
                    <span className={`badge badge-${getStatusColor(app.status)}`}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/admin/applications/${app._id}`} className="btn btn-sm btn-secondary">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Overdue Loans */}
        <div className="table-container mt-4">
          <div className="table-header">
            <h3 className="table-title">Overdue Installments</h3>
            <Link to="/admin/loan-accounts" className="btn btn-primary">View All</Link>
          </div>
          
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Loan Account</th>
                <th>Amount Due</th>
                <th>Due Date</th>
                <th>Overdue Days</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {overdueLoans.map((installment) => (
                <tr key={installment._id}>
                  <td>{installment.customer?.firstName} {installment.customer?.lastName}</td>
                  <td>{installment.loanAccount?.accountNumber}</td>
                  <td>${installment.dueAmount?.toLocaleString()}</td>
                  <td>{new Date(installment.dueDate).toLocaleDateString()}</td>
                  <td>
                    <span className="badge badge-danger">
                      {Math.ceil((new Date() - new Date(installment.dueDate)) / (1000 * 60 * 60 * 24))} days
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-primary">Remind</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const getStatusColor = (status) => {
  switch(status) {
    case 'approved': return 'success';
    case 'pending': return 'warning';
    case 'rejected': return 'danger';
    case 'under_review': return 'info';
    default: return 'secondary';
  }
};

export default AdminDashboard;