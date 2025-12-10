import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Sidebar from '../common/Sidebar';
import { loanService } from '../../services/loanService';

const ApplyLoan = () => {
  const navigate = useNavigate();
  const [loanTypes, setLoanTypes] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    loanType: '',
    loanTemplate: '',
    requestedAmount: '',
    requestedDuration: '',
    purpose: '',
    purposeDescription: '',
    employmentDetails: {
      companyName: '',
      jobTitle: '',
      monthlyIncome: '',
      employmentDuration: ''
    },
    financialDetails: {
      monthlyExpenses: '',
      otherLoanPayments: '',
      savingsAmount: ''
    },
    collateralDetails: '',
    coApplicant: {
      name: '',
      relationship: '',
      phone: '',
      income: ''
    }
  });

  useEffect(() => {
    fetchLoanTypes();
  }, []);

  useEffect(() => {
    if (formData.loanType) {
      fetchTemplates(formData.loanType);
    }
  }, [formData.loanType]);

  const fetchLoanTypes = async () => {
    try {
      const response = await loanService.getLoanTypes();
      setLoanTypes(response.data.filter(type => type.isActive));
    } catch (error) {
      toast.error('Failed to load loan types');
    }
  };

  const fetchTemplates = async (loanTypeId) => {
    try {
      const response = await loanService.getLoanTemplates({ loanType: loanTypeId });
      setTemplates(response.data.filter(t => t.isActive));
    } catch (error) {
      toast.error('Failed to load loan templates');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child, subChild] = name.split('.');
      
      if (subChild) {
        setFormData({
          ...formData,
          [parent]: {
            ...formData[parent],
            [child]: {
              ...formData[parent][child],
              [subChild]: value
            }
          }
        });
      } else {
        setFormData({
          ...formData,
          [parent]: {
            ...formData[parent],
            [child]: value
          }
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleTemplateSelect = (templateId) => {
    const selectedTemplate = templates.find(t => t._id === templateId);
    if (selectedTemplate) {
      setFormData({
        ...formData,
        loanTemplate: templateId,
        requestedAmount: selectedTemplate.amount,
        requestedDuration: selectedTemplate.duration
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await loanService.createLoanApplication(formData);
      toast.success('Loan application submitted successfully!');
      navigate('/customer/my-applications');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  const selectedLoanType = loanTypes.find(lt => lt._id === formData.loanType);

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <div className="content-area">
        <h1 className="mb-4">Apply for Loan</h1>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Loan Selection */}
            <div className="card mb-4">
              <h3 className="mb-3">Step 1: Select Loan Type</h3>
              
              <div className="form-group">
                <label>Loan Type *</label>
                <select
                  name="loanType"
                  className="form-control"
                  value={formData.loanType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Loan Type</option>
                  {loanTypes.map(type => (
                    <option key={type._id} value={type._id}>
                      {type.name} ({type.minLoanAmount.toLocaleString()} - {type.maxLoanAmount.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              {formData.loanType && (
                <div className="form-group">
                  <label>Loan Template (Optional)</label>
                  <select
                    name="loanTemplate"
                    className="form-control"
                    value={formData.loanTemplate}
                    onChange={(e) => handleTemplateSelect(e.target.value)}
                  >
                    <option value="">Select Template</option>
                    {templates.map(template => (
                      <option key={template._id} value={template._id}>
                        {template.name} - ${template.amount.toLocaleString()} for {template.duration} months
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="d-flex" style={{ gap: '15px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Requested Amount *</label>
                  <input
                    type="number"
                    name="requestedAmount"
                    className="form-control"
                    value={formData.requestedAmount}
                    onChange={handleChange}
                    required
                    min={selectedLoanType?.minLoanAmount || 0}
                    max={selectedLoanType?.maxLoanAmount || 1000000}
                  />
                  {selectedLoanType && (
                    <small className="text-muted">
                      Range: ${selectedLoanType.minLoanAmount.toLocaleString()} - ${selectedLoanType.maxLoanAmount.toLocaleString()}
                    </small>
                  )}
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label>Duration (Months) *</label>
                  <input
                    type="number"
                    name="requestedDuration"
                    className="form-control"
                    value={formData.requestedDuration}
                    onChange={handleChange}
                    required
                    min={selectedLoanType?.minDuration || 1}
                    max={selectedLoanType?.maxDuration || 60}
                  />
                  {selectedLoanType && (
                    <small className="text-muted">
                      Range: {selectedLoanType.minDuration} - {selectedLoanType.maxDuration} months
                    </small>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Loan Purpose */}
            <div className="card mb-4">
              <h3 className="mb-3">Step 2: Loan Purpose</h3>
              
              <div className="form-group">
                <label>Purpose *</label>
                <select
                  name="purpose"
                  className="form-control"
                  value={formData.purpose}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Purpose</option>
                  <option value="business">Business</option>
                  <option value="education">Education</option>
                  <option value="medical">Medical</option>
                  <option value="personal">Personal</option>
                  <option value="home_improvement">Home Improvement</option>
                  <option value="vehicle">Vehicle</option>
                  <option value="wedding">Wedding</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Purpose Description *</label>
                <textarea
                  name="purposeDescription"
                  className="form-control"
                  value={formData.purposeDescription}
                  onChange={handleChange}
                  rows="3"
                  required
                  placeholder="Describe how you plan to use the loan..."
                />
              </div>
            </div>

            {/* Step 3: Employment Details */}
            <div className="card mb-4">
              <h3 className="mb-3">Step 3: Employment Details</h3>
              
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  name="employmentDetails.companyName"
                  className="form-control"
                  value={formData.employmentDetails.companyName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Job Title</label>
                <input
                  type="text"
                  name="employmentDetails.jobTitle"
                  className="form-control"
                  value={formData.employmentDetails.jobTitle}
                  onChange={handleChange}
                />
              </div>

              <div className="d-flex" style={{ gap: '15px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Monthly Income</label>
                  <input
                    type="number"
                    name="employmentDetails.monthlyIncome"
                    className="form-control"
                    value={formData.employmentDetails.monthlyIncome}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label>Employment Duration</label>
                  <input
                    type="text"
                    name="employmentDetails.employmentDuration"
                    className="form-control"
                    value={formData.employmentDetails.employmentDuration}
                    onChange={handleChange}
                    placeholder="e.g., 2 years"
                  />
                </div>
              </div>
            </div>

            {/* Step 4: Financial Details */}
            <div className="card mb-4">
              <h3 className="mb-3">Step 4: Financial Details</h3>
              
              <div className="d-flex" style={{ gap: '15px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Monthly Expenses</label>
                  <input
                    type="number"
                    name="financialDetails.monthlyExpenses"
                    className="form-control"
                    value={formData.financialDetails.monthlyExpenses}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label>Other Loan Payments</label>
                  <input
                    type="number"
                    name="financialDetails.otherLoanPayments"
                    className="form-control"
                    value={formData.financialDetails.otherLoanPayments}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label>Savings Amount</label>
                  <input
                    type="number"
                    name="financialDetails.savingsAmount"
                    className="form-control"
                    value={formData.financialDetails.savingsAmount}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Step 5: Additional Information */}
            <div className="card mb-4">
              <h3 className="mb-3">Step 5: Additional Information</h3>
              
              <div className="form-group">
                <label>Collateral Details (if any)</label>
                <textarea
                  name="collateralDetails"
                  className="form-control"
                  value={formData.collateralDetails}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Describe any collateral you can offer..."
                />
              </div>

              <div className="form-group">
                <label>Co-Applicant Name (if any)</label>
                <input
                  type="text"
                  name="coApplicant.name"
                  className="form-control"
                  value={formData.coApplicant.name}
                  onChange={handleChange}
                />
              </div>

              <div className="d-flex" style={{ gap: '15px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Relationship</label>
                  <input
                    type="text"
                    name="coApplicant.relationship"
                    className="form-control"
                    value={formData.coApplicant.relationship}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="coApplicant.phone"
                    className="form-control"
                    value={formData.coApplicant.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary btn-lg"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplyLoan;