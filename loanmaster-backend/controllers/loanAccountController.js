const asyncHandler = require('express-async-handler');
const LoanAccount = require('../models/LoanAccount');
const LoanApplication = require('../models/LoanApplication');
const Installment = require('../models/Installment');
const Transaction = require('../models/Transaction');
const LoanType = require('../models/LoanType');

// @desc    Create loan account from approved application
// @route   POST /api/loan-accounts
// @access  Private/Admin
const createLoanAccount = asyncHandler(async (req, res) => {
  const { 
    loanApplicationId, 
    disbursementDate, 
    startDate, 
    endDate,
    guarantorDetails,
    insuranceDetails 
  } = req.body;

  // Get approved loan application
  const loanApplication = await LoanApplication.findById(loanApplicationId)
    .populate('loanType')
    .populate('loanTemplate');

  if (!loanApplication) {
    res.status(404);
    throw new Error('Loan application not found');
  }

  if (loanApplication.status !== 'approved') {
    res.status(400);
    throw new Error('Only approved applications can be converted to loan accounts');
  }

  // Check if loan account already exists for this application
  const existingAccount = await LoanAccount.findOne({ loanApplication: loanApplicationId });
  if (existingAccount) {
    res.status(400);
    throw new Error('Loan account already exists for this application');
  }

  const principalAmount = loanApplication.approvedAmount;
  const interestRate = loanApplication.approvedInterestRate;
  const duration = loanApplication.approvedDuration;
  const durationUnit = loanApplication.requestedDurationUnit || 'months';

  // Calculate installment amount (simple interest calculation)
  const monthlyInterestRate = interestRate / 12 / 100;
  const installmentAmount = principalAmount * monthlyInterestRate * 
    Math.pow(1 + monthlyInterestRate, duration) / 
    (Math.pow(1 + monthlyInterestRate, duration) - 1);

  const totalPayableAmount = installmentAmount * duration;
  const interestAmount = totalPayableAmount - principalAmount;

  // Create loan account
  const loanAccount = await LoanAccount.create({
    customer: loanApplication.customer,
    loanApplication: loanApplicationId,
    loanType: loanApplication.loanType._id,
    loanTemplate: loanApplication.loanTemplate,
    principalAmount,
    interestRate,
    duration,
    durationUnit,
    startDate: startDate || disbursementDate || new Date(),
    endDate: endDate || new Date(new Date().setMonth(new Date().getMonth() + duration)),
    installmentAmount: Math.round(installmentAmount * 100) / 100,
    installmentFrequency: 'monthly',
    totalInstallments: duration,
    remainingInstallments: duration,
    remainingAmount: totalPayableAmount,
    interestAmount: Math.round(interestAmount * 100) / 100,
    totalPayableAmount: Math.round(totalPayableAmount * 100) / 100,
    nextPaymentDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
    guarantorDetails,
    insuranceDetails,
    collateralDetails: loanApplication.collateralDetails,
    createdBy: req.user._id
  });

  // Create installments
  const installments = [];
  for (let i = 1; i <= duration; i++) {
    const dueDate = new Date(startDate || new Date());
    dueDate.setMonth(dueDate.getMonth() + i);

    installments.push({
      loanAccount: loanAccount._id,
      customer: loanApplication.customer,
      installmentNumber: i,
      dueDate,
      dueAmount: Math.round(installmentAmount * 100) / 100,
      principalAmount: Math.round(principalAmount / duration * 100) / 100,
      interestAmount: Math.round(interestAmount / duration * 100) / 100,
      status: 'pending'
    });
  }

  await Installment.insertMany(installments);

  // Create disbursement transaction
  await Transaction.create({
    loanAccount: loanAccount._id,
    customer: loanApplication.customer,
    type: 'loan_disbursement',
    amount: principalAmount,
    paymentMethod: 'bank_transfer',
    description: `Loan disbursement for account ${loanAccount.accountNumber}`,
    status: 'completed',
    processedBy: req.user._id
  });

  // Update application status
  loanApplication.disbursementDate = disbursementDate || new Date();
  await loanApplication.save();

  res.status(201).json(loanAccount);
});

// @desc    Get all loan accounts
// @route   GET /api/loan-accounts
// @access  Private
const getLoanAccounts = asyncHandler(async (req, res) => {
  let query = {};
  
  // If user is customer, only show their accounts
  if (req.user.role === 'customer') {
    query.customer = req.user._id;
  }
  
  // Filter by status if provided
  if (req.query.status) {
    query.status = req.query.status;
  }
  
  // Filter by loan type if provided
  if (req.query.loanType) {
    query.loanType = req.query.loanType;
  }
  
  const loanAccounts = await LoanAccount.find(query)
    .populate('customer', 'firstName lastName email phone')
    .populate('loanType', 'name code')
    .populate('loanTemplate', 'name code')
    .populate('loanApplication', 'applicationNumber purpose')
    .populate('createdBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
  
  res.json(loanAccounts);
});

// @desc    Get single loan account
// @route   GET /api/loan-accounts/:id
// @access  Private
const getLoanAccountById = asyncHandler(async (req, res) => {
  const loanAccount = await LoanAccount.findById(req.params.id)
    .populate('customer', 'firstName lastName email phone dateOfBirth address')
    .populate('loanType')
    .populate('loanTemplate')
    .populate('loanApplication')
    .populate('createdBy', 'firstName lastName email');

  if (!loanAccount) {
    res.status(404);
    throw new Error('Loan account not found');
  }

  // Check if user has permission to view this account
  if (req.user.role === 'customer' && 
      loanAccount.customer._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view this account');
  }

  // Get installments
  const installments = await Installment.find({ loanAccount: loanAccount._id })
    .sort('installmentNumber');

  res.json({
    ...loanAccount.toObject(),
    installments
  });
});

// @desc    Update loan account status
// @route   PUT /api/loan-accounts/:id/status
// @access  Private/Admin
const updateLoanAccountStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const loanAccount = await LoanAccount.findById(req.params.id);

  if (!loanAccount) {
    res.status(404);
    throw new Error('Loan account not found');
  }

  loanAccount.status = status;
  
  if (status === 'closed' || status === 'settled') {
    loanAccount.remainingAmount = 0;
    loanAccount.remainingInstallments = 0;
  }

  const updatedAccount = await loanAccount.save();
  res.json(updatedAccount);
});

// @desc    Get loan account summary
// @route   GET /api/loan-accounts/:id/summary
// @access  Private
const getLoanAccountSummary = asyncHandler(async (req, res) => {
  const loanAccount = await LoanAccount.findById(req.params.id);

  if (!loanAccount) {
    res.status(404);
    throw new Error('Loan account not found');
  }

  // Check if user has permission
  if (req.user.role === 'customer' && 
      loanAccount.customer.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view this account');
  }

  // Get installments summary
  const installments = await Installment.find({ loanAccount: loanAccount._id });
  
  const summary = {
    totalInstallments: installments.length,
    paidInstallments: installments.filter(i => i.status === 'paid').length,
    pendingInstallments: installments.filter(i => i.status === 'pending').length,
    overdueInstallments: installments.filter(i => i.status === 'overdue').length,
    totalPaid: installments.reduce((sum, i) => sum + i.paidAmount, 0),
    totalDue: installments.reduce((sum, i) => sum + i.dueAmount, 0),
    nextInstallment: installments.find(i => i.status === 'pending'),
    lateFees: installments.reduce((sum, i) => sum + i.lateFee, 0)
  };

  res.json(summary);
});

// @desc    Get customer loan accounts
// @route   GET /api/loan-accounts/customer/:customerId
// @access  Private/Admin
const getCustomerLoanAccounts = asyncHandler(async (req, res) => {
  const loanAccounts = await LoanAccount.find({ customer: req.params.customerId })
    .populate('loanType', 'name code')
    .populate('loanApplication', 'applicationNumber purpose')
    .sort({ createdAt: -1 });

  res.json(loanAccounts);
});

module.exports = {
  createLoanAccount,
  getLoanAccounts,
  getLoanAccountById,
  updateLoanAccountStatus,
  getLoanAccountSummary,
  getCustomerLoanAccounts
};