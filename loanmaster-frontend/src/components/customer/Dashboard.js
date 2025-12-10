import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../common/Sidebar';
import { loanService } from '../../services/loanService';

const CustomerDashboard = () => {
  const [stats, setStats] = useState({
    activeLoans: 0,
    totalLoans: 0,
    totalBorrowed: 0,
    nextPayment: 0
  });
  const [recentLoans, setRecentLoans] = useState([]);
  const [upcomingPayments, setUpcomingPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [
        loansRes,
        installmentsRes
      ] = await Promise.all([
        loanService.getLoanAccounts(),
        loanService.getInstallments({ status: 'pending' })
      ]);

      const activeLoans = loansRes.data.filter(loan => loan.status === 'active');
      const totalBorrowed = loansRes.data.reduce((sum, loan) => sum + loan.principalAmount, 0);
      
      // Find next payment
      const nextPayment = installmentsRes.data
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];

      setStats({
        activeLoans: activeLoans.length,
        totalLoans: loansRes.data.length,
        totalBorrowed,
        nextPayment: nextPayment?.dueAmount || 0
      });

      setRecentLoans(loansRes.data.slice(0, 3));
      setUpcomingPayments(installmentsRes.data.slice(0, 5));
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
        <h1 className="mb-4">My Dashboard</h1>
        
        {/* Welcome Message */}
        <div className="card mb-4">
          <h2>Welcome back!</h2>
          <p>Manage your loans, track payments, and apply for new loans from your dashboard.</p>
          <Link to="/customer/apply-loan" className="btn btn-primary">
            Apply for New Loan
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-title">Active Loans</div>
            <div className="card-value">{stats.activeLoans}</div>
            <Link to="/customer/my-loans" className="btn btn-sm btn-primary">View Details</Link>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Total Borrowed</div>
            <div className="card-value">${stats.totalBorrowed.toLocaleString()}</div>
            <div className="card-change">Loan History</div>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Next Payment</div>
            <div className="card-value">${stats.nextPayment.toLocaleString()}</div>
            <Link to="/customer/installments" className="btn btn-sm btn-primary">View All</Link>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Credit Score</div>
            <div className="card-value">750</div>
            <div className="card-change">Good</div>
          </div>
        </div>

        {/* Recent Loans */}
        <div className="table-container mt-4">
          <div className="table-header">
            <h3 className="table-title">My Loans</h3>
            <Link to="/customer/my-loans" className="btn btn-primary">View All Loans</Link>
          </div>
          
          {recentLoans.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Account #</th>
                  <th>Loan Type</th>
                  <th>Amount</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentLoans.map((loan) => (
                  <tr key={loan._id}>
                    <td>{loan.accountNumber}</td>
                    <td>{loan.loanType?.name}</td>
                    <td>${loan.principalAmount?.toLocaleString()}</td>
                    <td>${loan.remainingAmount?.toLocaleString()}</td>
                    <td>
                      <span className={`badge badge-${getStatusColor(loan.status)}`}>
                        {loan.status}
                      </span>
                    </td>
                    <td>
                      <Link to={`/customer/my-loans/${loan._id}`} className="btn btn-sm btn-secondary">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center p-4">
              <p>No loans yet. Apply for your first loan!</p>
              <Link to="/customer/apply-loan" className="btn btn-primary">
                Apply Now
              </Link>
            </div>
          )}
        </div>

        {/* Upcoming Payments */}
        <div className="table-container mt-4">
          <div className="table-header">
            <h3 className="table-title">Upcoming Payments</h3>
            <Link to="/customer/installments" className="btn btn-primary">View All</Link>
          </div>
          
          {upcomingPayments.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Loan Account</th>
                  <th>Installment #</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {upcomingPayments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{payment.loanAccount?.accountNumber}</td>
                    <td>#{payment.installmentNumber}</td>
                    <td>{new Date(payment.dueDate).toLocaleDateString()}</td>
                    <td>${payment.dueAmount?.toLocaleString()}</td>
                    <td>
                      <span className={`badge badge-${getPaymentStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      {payment.status === 'pending' && (
                        <button className="btn btn-sm btn-primary">
                          Pay Now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center p-4">
              <p>No upcoming payments.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getStatusColor = (status) => {
  switch(status) {
    case 'active': return 'success';
    case 'closed': return 'secondary';
    case 'overdue': return 'danger';
    default: return 'warning';
  }
};

const getPaymentStatusColor = (status) => {
  switch(status) {
    case 'paid': return 'success';
    case 'pending': return 'warning';
    case 'overdue': return 'danger';
    default: return 'secondary';
  }
};

export default CustomerDashboard;