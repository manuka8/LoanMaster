import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Sidebar from '../common/Sidebar';
import { loanService } from '../../services/loanService';

const MyLoans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const response = await loanService.getLoanAccounts();
      setLoans(response.data);
    } catch (error) {
      toast.error('Failed to load loans');
    } finally {
      setLoading(false);
    }
  };

  const viewLoanDetails = async (loanId) => {
    try {
      const response = await loanService.getLoanAccount(loanId);
      setSelectedLoan(response.data);
      setShowDetails(true);
    } catch (error) {
      toast.error('Failed to load loan details');
    }
  };

  const handlePayInstallment = (loanId) => {
    // Navigate to payments page or open payment modal
    toast.info('Redirecting to payment page...');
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
        <div className="table-header mb-4">
          <h1 className="table-title">My Loans</h1>
          <Link to="/customer/apply-loan" className="btn btn-primary">
            + Apply for New Loan
          </Link>
        </div>

        <div className="table-container">
          {loans.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Account #</th>
                  <th>Loan Type</th>
                  <th>Amount</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Next Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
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
                      {loan.nextPaymentDate ? (
                        <>
                          ${loan.installmentAmount?.toLocaleString()}<br/>
                          <small>{new Date(loan.nextPaymentDate).toLocaleDateString()}</small>
                        </>
                      ) : 'N/A'}
                    </td>
                    <td>
                      <div className="d-flex" style={{ gap: '5px' }}>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => viewLoanDetails(loan._id)}
                        >
                          Details
                        </button>
                        {loan.status === 'active' && (
                          <button 
                            className="btn btn-sm btn-primary"
                            onClick={() => handlePayInstallment(loan._id)}
                          >
                            Pay Now
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center p-4">
              <p>You don't have any loans yet.</p>
              <Link to="/customer/apply-loan" className="btn btn-primary">
                Apply for Your First Loan
              </Link>
            </div>
          )}
        </div>

        {/* Loan Details Modal */}
        {showDetails && selectedLoan && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Loan Details</h2>
                <button 
                  className="modal-close"
                  onClick={() => {
                    setShowDetails(false);
                    setSelectedLoan(null);
                  }}
                >
                  ×
                </button>
              </div>
              
              <div className="loan-details">
                <div className="d-flex justify-between mb-3">
                  <div>
                    <strong>Account Number:</strong> {selectedLoan.accountNumber}
                  </div>
                  <div>
                    <span className={`badge badge-${getStatusColor(selectedLoan.status)}`}>
                      {selectedLoan.status}
                    </span>
                  </div>
                </div>

                <div className="card mb-3">
                  <h4>Loan Information</h4>
                  <div className="d-flex" style={{ gap: '20px' }}>
                    <div>
                      <p><strong>Loan Type:</strong> {selectedLoan.loanType?.name}</p>
                      <p><strong>Principal Amount:</strong> ${selectedLoan.principalAmount?.toLocaleString()}</p>
                      <p><strong>Interest Rate:</strong> {selectedLoan.interestRate}%</p>
                    </div>
                    <div>
                      <p><strong>Duration:</strong> {selectedLoan.duration} {selectedLoan.durationUnit}</p>
                      <p><strong>Start Date:</strong> {new Date(selectedLoan.startDate).toLocaleDateString()}</p>
                      <p><strong>End Date:</strong> {new Date(selectedLoan.endDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="card mb-3">
                  <h4>Payment Information</h4>
                  <div className="d-flex" style={{ gap: '20px' }}>
                    <div>
                      <p><strong>Installment Amount:</strong> ${selectedLoan.installmentAmount?.toLocaleString()}</p>
                      <p><strong>Total Payable:</strong> ${selectedLoan.totalPayableAmount?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p><strong>Paid Amount:</strong> ${selectedLoan.paidAmount?.toLocaleString()}</p>
                      <p><strong>Remaining Amount:</strong> ${selectedLoan.remainingAmount?.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h4>Installment Progress</h4>
                  <div className="d-flex justify-between align-center">
                    <div>
                      <p>Installments: {selectedLoan.paidInstallments} of {selectedLoan.totalInstallments} paid</p>
                      <div style={{ 
                        width: '100%', 
                        height: '10px', 
                        backgroundColor: '#e9ecef',
                        borderRadius: '5px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${(selectedLoan.paidInstallments / selectedLoan.totalInstallments) * 100}%`,
                          height: '100%',
                          backgroundColor: '#28a745'
                        }}></div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p><strong>Next Payment:</strong></p>
                      <p>${selectedLoan.installmentAmount?.toLocaleString()} on {selectedLoan.nextPaymentDate ? new Date(selectedLoan.nextPaymentDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="form-actions mt-3">
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      // Navigate to payments
                      toast.info('Redirecting to payment...');
                    }}
                  >
                    Make Payment
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowDetails(false);
                      setSelectedLoan(null);
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const getStatusColor = (status) => {
  switch(status) {
    case 'active': return 'success';
    case 'closed': return 'secondary';
    case 'overdue': return 'danger';
    case 'defaulted': return 'danger';
    default: return 'warning';
  }
};

export default MyLoans;