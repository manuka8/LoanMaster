import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Sidebar from '../common/Sidebar';
import { loanService } from '../../services/loanService';

const LoanTypeManager = () => {
  const [loanTypes, setLoanTypes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    minLoanAmount: 0,
    maxLoanAmount: 0,
    minDuration: 1,
    maxDuration: 12,
    durationUnit: 'months',
    processingFee: 0,
    lateFee: 0,
    earlyRepaymentFee: 0,
    interestRates: []
  });

  useEffect(() => {
    fetchLoanTypes();
  }, []);

  const fetchLoanTypes = async () => {
    try {
      const response = await loanService.getLoanTypes();
      setLoanTypes(response.data);
    } catch (error) {
      toast.error('Failed to fetch loan types');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseFloat(value) : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingType) {
        await loanService.updateLoanType(editingType._id, formData);
        toast.success('Loan type updated successfully');
      } else {
        await loanService.createLoanType(formData);
        toast.success('Loan type created successfully');
      }
      
      setShowForm(false);
      setEditingType(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        minLoanAmount: 0,
        maxLoanAmount: 0,
        minDuration: 1,
        maxDuration: 12,
        durationUnit: 'months',
        processingFee: 0,
        lateFee: 0,
        earlyRepaymentFee: 0,
        interestRates: []
      });
      
      fetchLoanTypes();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (loanType) => {
    setEditingType(loanType);
    setFormData({
      name: loanType.name,
      code: loanType.code,
      description: loanType.description,
      minLoanAmount: loanType.minLoanAmount,
      maxLoanAmount: loanType.maxLoanAmount,
      minDuration: loanType.minDuration,
      maxDuration: loanType.maxDuration,
      durationUnit: loanType.durationUnit,
      processingFee: loanType.processingFee,
      lateFee: loanType.lateFee,
      earlyRepaymentFee: loanType.earlyRepaymentFee,
      interestRates: loanType.interestRates
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this loan type?')) {
      try {
        await loanService.deleteLoanType(id);
        toast.success('Loan type deleted');
        fetchLoanTypes();
      } catch (error) {
        toast.error('Failed to delete loan type');
      }
    }
  };

  const handleToggleStatus = async (loanType) => {
    try {
      await loanService.updateLoanType(loanType._id, {
        isActive: !loanType.isActive
      });
      toast.success(`Loan type ${loanType.isActive ? 'deactivated' : 'activated'}`);
      fetchLoanTypes();
    } catch (error) {
      toast.error('Failed to update status');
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
        <div className="table-header mb-4">
          <h1 className="table-title">Loan Types Management</h1>
          <button 
            className="btn btn-primary" 
            onClick={() => {
              setEditingType(null);
              setShowForm(true);
            }}
          >
            + Add Loan Type
          </button>
        </div>

        {showForm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">
                  {editingType ? 'Edit Loan Type' : 'Add New Loan Type'}
                </h2>
                <button 
                  className="modal-close"
                  onClick={() => {
                    setShowForm(false);
                    setEditingType(null);
                  }}
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Code *</label>
                  <input
                    type="text"
                    name="code"
                    className="form-control"
                    value={formData.code}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    className="form-control"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    required
                  />
                </div>

                <div className="d-flex" style={{ gap: '15px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Minimum Amount *</label>
                    <input
                      type="number"
                      name="minLoanAmount"
                      className="form-control"
                      value={formData.minLoanAmount}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Maximum Amount *</label>
                    <input
                      type="number"
                      name="maxLoanAmount"
                      className="form-control"
                      value={formData.maxLoanAmount}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="d-flex" style={{ gap: '15px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Minimum Duration *</label>
                    <input
                      type="number"
                      name="minDuration"
                      className="form-control"
                      value={formData.minDuration}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Maximum Duration *</label>
                    <input
                      type="number"
                      name="maxDuration"
                      className="form-control"
                      value={formData.maxDuration}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Duration Unit</label>
                    <select
                      name="durationUnit"
                      className="form-control"
                      value={formData.durationUnit}
                      onChange={handleChange}
                    >
                      <option value="days">Days</option>
                      <option value="months">Months</option>
                      <option value="years">Years</option>
                    </select>
                  </div>
                </div>

                <div className="d-flex" style={{ gap: '15px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Processing Fee</label>
                    <input
                      type="number"
                      name="processingFee"
                      className="form-control"
                      value={formData.processingFee}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Late Fee</label>
                    <input
                      type="number"
                      name="lateFee"
                      className="form-control"
                      value={formData.lateFee}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Early Repayment Fee</label>
                    <input
                      type="number"
                      name="earlyRepaymentFee"
                      className="form-control"
                      value={formData.earlyRepaymentFee}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-actions mt-3">
                  <button type="submit" className="btn btn-primary">
                    {editingType ? 'Update' : 'Create'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowForm(false);
                      setEditingType(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Min Amount</th>
                <th>Max Amount</th>
                <th>Duration</th>
                <th>Interest Rates</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loanTypes.map((loanType) => (
                <tr key={loanType._id}>
                  <td><strong>{loanType.code}</strong></td>
                  <td>{loanType.name}</td>
                  <td>${loanType.minLoanAmount.toLocaleString()}</td>
                  <td>${loanType.maxLoanAmount.toLocaleString()}</td>
                  <td>{loanType.minDuration}-{loanType.maxDuration} {loanType.durationUnit}</td>
                  <td>
                    {loanType.interestRates.map(rate => (
                      <div key={rate._id}>
                        {rate.duration} {rate.durationUnit}: {rate.interestRate}%
                      </div>
                    ))}
                  </td>
                  <td>
                    <span className={`badge ${loanType.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {loanType.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex" style={{ gap: '5px' }}>
                      <button 
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleEdit(loanType)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-sm btn-warning"
                        onClick={() => handleToggleStatus(loanType)}
                      >
                        {loanType.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(loanType._id)}
                      >
                        Delete
                      </button>
                    </div>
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

export default LoanTypeManager;