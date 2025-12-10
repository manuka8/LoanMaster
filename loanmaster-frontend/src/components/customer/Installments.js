import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Sidebar from '../common/Sidebar';
import { loanService } from '../../services/loanService';

const Installments = () => {
  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState(null);
  const [paymentData, setPaymentData] = useState({
    paidAmount: '',
    paymentMethod: 'online_payment',
    paymentReference: ''
  });

  useEffect(() => {
    fetchInstallments();
  }, []);

  const fetchInstallments = async () => {
    try {
      const response = await loanService.getInstallments();
      setInstallments(response.data);
    } catch (error) {
      toast.error('Failed to load installments');
    } finally {
      setLoading(false);
    }
  };

  const handlePayClick = (installment) => {
    setSelectedInstallment(installment);
    setPaymentData({
      paidAmount: installment.dueAmount + (installment.lateFee || 0),
      paymentMethod: 'online_payment',
      paymentReference: ''
    });
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await loanService.payInstallment(selectedInstallment._id, paymentData);
      toast.success('Payment processed successfully!');
      setShowPaymentModal(false);
      setSelectedInstallment(null);
      fetchInstallments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Payment failed');
    }
  };

  const getTotalDue = (installment) => {
    return installment.dueAmount + (installment.lateFee || 0);
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const pendingInstallments = installments.filter(i => i.status === 'pending');
  const paidInstallments = installments.filter(i => i.status === 'paid');

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <div className="content-area">
        <h1 className="mb-4">My Installments</h1>

        {/* Stats */}
        <div className="dashboard-grid mb-4">
          <div className="dashboard-card">
            <div className="card-title">Total Installments</div>
            <div className="card-value">{installments.length}</div>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Pending</div>
            <div className="card-value">{pendingInstallments.length}</div>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Overdue</div>
            <div className="card-value">
              {installments.filter(i => isOverdue(i.dueDate) && i.status === 'pending').length}
            </div>
          </div>
          
          <div className="dashboard-card">
            <div className="card-title">Total Paid</div>
            <div className="card-value">
              ${paidInstallments.reduce((sum, i) => sum + i.paidAmount, 0).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Pending Installments */}
        <div className="table-container mb-4">
          <h3 className="table-title mb-3">Pending Installments</h3>
          
          {pendingInstallments.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Loan Account</th>
                  <th>Installment #</th>
                  <th>Due Date</th>
                  <th>Amount Due</th>
                  <th>Late Fee</th>
                  <th>Total Due</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingInstallments.map((installment) => {
                  const overdue = isOverdue(installment.dueDate);
                  return (
                    <tr key={installment._id} className={overdue ? 'table-danger' : ''}>
                      <td>{installment.loanAccount?.accountNumber}</td>
                      <td>#{installment.installmentNumber}</td>
                      <td>
                        {new Date(installment.dueDate).toLocaleDateString()}
                        {overdue && <span className="badge badge-danger ml-2">Overdue</span>}
                      </td>
                      <td>${installment.dueAmount?.toLocaleString()}</td>
                      <td>${installment.lateFee?.toLocaleString() || '0'}</td>
                      <td>${getTotalDue(installment).toLocaleString()}</td>
                      <td>
                        <span className={`badge badge-${overdue ? 'danger' : 'warning'}`}>
                          {overdue ? 'Overdue' : 'Pending'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => handlePayClick(installment)}
                        >
                          Pay Now
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center p-4">
              <p>No pending installments.</p>
            </div>
          )}
        </div>

        {/* Payment History */}
        <div className="table-container">
          <h3 className="table-title mb-3">Payment History</h3>
          
          {paidInstallments.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Loan Account</th>
                  <th>Installment #</th>
                  <th>Paid Date</th>
                  <th>Amount Paid</th>
                  <th>Payment Method</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paidInstallments.map((installment) => (
                  <tr key={installment._id}>
                    <td>{installment.loanAccount?.accountNumber}</td>
                    <td>#{installment.installmentNumber}</td>
                    <td>{installment.paidDate ? new Date(installment.paidDate).toLocaleDateString() : 'N/A'}</td>
                    <td>${installment.paidAmount?.toLocaleString()}</td>
                    <td>{installment.paymentMethod?.replace('_', ' ')}</td>
                    <td>
                      <span className="badge badge-success">Paid</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center p-4">
              <p>No payment history available.</p>
            </div>
          )}
        </div>

        {/* Payment Modal */}
        {showPaymentModal && selectedInstallment && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Make Payment</h2>
                <button 
                  className="modal-close"
                  onClick={() => {
                    setShowPaymentModal(false);
                    setSelectedInstallment(null);
                  }}
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handlePaymentSubmit}>
                <div className="card mb-3">
                  <h4>Payment Details</h4>
                  <p><strong>Installment:</strong> #{selectedInstallment.installmentNumber}</p>
                  <p><strong>Due Amount:</strong> ${selectedInstallment.dueAmount?.toLocaleString()}</p>
                  {selectedInstallment.lateFee > 0 && (
                    <p><strong>Late Fee:</strong> ${selectedInstallment.lateFee?.toLocaleString()}</p>
                  )}
                  <p><strong>Total Due:</strong> ${getTotalDue(selectedInstallment).toLocaleString()}</p>
                </div>

                <div className="form-group">
                  <label>Amount to Pay *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={paymentData.paidAmount}
                    onChange={(e) => setPaymentData({...paymentData, paidAmount: e.target.value})}
                    required
                    min={getTotalDue(selectedInstallment)}
                  />
                  <small className="text-muted">
                    Minimum payment: ${getTotalDue(selectedInstallment).toLocaleString()}
                  </small>
                </div>

                <div className="form-group">
                  <label>Payment Method *</label>
                  <select
                    className="form-control"
                    value={paymentData.paymentMethod}
                    onChange={(e) => setPaymentData({...paymentData, paymentMethod: e.target.value})}
                    required
                  >
                    <option value="online_payment">Online Payment</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cash">Cash</option>
                    <option value="check">Check</option>
                  </select>
                </div>

                {paymentData.paymentMethod === 'bank_transfer' && (
                  <div className="form-group">
                    <label>Reference Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={paymentData.paymentReference}
                      onChange={(e) => setPaymentData({...paymentData, paymentReference: e.target.value})}
                      placeholder="Enter bank reference number"
                    />
                  </div>
                )}

                <div className="alert alert-info">
                  <p><strong>Bank Details:</strong></p>
                  <p>Bank: ABC Bank</p>
                  <p>Account: 1234567890</p>
                  <p>Name: LoanMaster Inc.</p>
                  <p>Reference: Installment #{selectedInstallment.installmentNumber}</p>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    Confirm Payment
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowPaymentModal(false);
                      setSelectedInstallment(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Installments;