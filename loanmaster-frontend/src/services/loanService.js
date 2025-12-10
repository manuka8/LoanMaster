import api from './api';

export const loanService = {
  // Loan Types
  getLoanTypes: () => api.get('/loan-types'),
  createLoanType: (data) => api.post('/loan-types', data),
  updateLoanType: (id, data) => api.put(`/loan-types/${id}`, data),
  deleteLoanType: (id) => api.delete(`/loan-types/${id}`),
  addInterestRate: (id, data) => api.post(`/loan-types/${id}/interest-rates`, data),

  // Loan Templates
  getLoanTemplates: () => api.get('/loan-templates'),
  createLoanTemplate: (data) => api.post('/loan-templates', data),
  updateLoanTemplate: (id, data) => api.put(`/loan-templates/${id}`, data),
  deleteLoanTemplate: (id) => api.delete(`/loan-templates/${id}`),

  // Loan Applications
  getLoanApplications: (params) => api.get('/loan-applications', { params }),
  createLoanApplication: (data) => api.post('/loan-applications', data),
  getLoanApplication: (id) => api.get(`/loan-applications/${id}`),
  updateApplicationStatus: (id, data) => api.put(`/loan-applications/${id}/status`, data),
  addDocument: (id, data) => api.post(`/loan-applications/${id}/documents`, data),

  // Loan Accounts
  getLoanAccounts: (params) => api.get('/loan-accounts', { params }),
  createLoanAccount: (data) => api.post('/loan-accounts', data),
  getLoanAccount: (id) => api.get(`/loan-accounts/${id}`),
  getLoanAccountSummary: (id) => api.get(`/loan-accounts/${id}/summary`),
  updateLoanAccountStatus: (id, data) => api.put(`/loan-accounts/${id}/status`, data),

  // Installments
  getInstallments: (params) => api.get('/installments/customer', { params }),
  getInstallmentsByLoan: (loanAccountId) => api.get(`/installments/loan-account/${loanAccountId}`),
  payInstallment: (id, data) => api.post(`/installments/${id}/pay`, data),
  getOverdueInstallments: () => api.get('/installments/overdue'),

  // Stats
  getApplicationStats: () => api.get('/loan-applications/stats'),
  getPaymentStats: () => api.get('/installments/stats'),
};