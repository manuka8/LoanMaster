const asyncHandler = require('express-async-handler');
const Installment = require('../models/Installment');
const LoanAccount = require('../models/LoanAccount');
const Transaction = require('../models/Transaction');

// @desc    Pay installment
// @route   POST /api/installments/:id/pay
// @access  Private
const payInstallment = asyncHandler(async (req, res) => {
  const { paidAmount, paymentMethod, paymentReference, remarks } = req.body;
  const installment = await Installment.findById(req.params.id)
    .populate('loanAccount')
    .populate('customer');

  if (!installment) {
    res.status(404);
    throw new Error('Installment not found');
  }

  // Check if user has permission
  if (req.user.role === 'customer' && 
      installment.customer._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to pay this installment');
  }

  if (installment.status === 'paid') {
    res.status(400);
    throw new Error('Installment already paid');
  }

  // Calculate late fee if overdue
  let lateFee = 0;
  if (new Date() > installment.dueDate && installment.loanAccount.lateFee > 0) {
    const daysOverdue = Math.ceil((new Date() - installment.dueDate) / (1000 * 60 * 60 * 24));
    lateFee = daysOverdue * (installment.loanAccount.lateFee / 30); // Daily late fee
    installment.lateFee = Math.round(lateFee * 100) / 100;
  }

  const totalDue = installment.dueAmount + installment.lateFee;

  // Update installment
  installment.paidAmount = paidAmount;
  installment.paidDate = new Date();
  installment.paymentMethod = paymentMethod;
  installment.paymentReference = paymentReference;
  installment.remarks = remarks;
  installment.processedBy = req.user._id;

  if (paidAmount >= totalDue) {
    installment.status = 'paid';
    installment.paidLateFee = installment.lateFee;
  } else if (paidAmount > 0) {
    installment.status = 'partial';
  }

  await installment.save();

  // Update loan account
  const loanAccount = await LoanAccount.findById(installment.loanAccount._id);
  loanAccount.paidAmount += paidAmount;
  loanAccount.paidInstallments = await Installment.countDocuments({
    loanAccount: installment.loanAccount._id,
    status: 'paid'
  });
  loanAccount.lastPaymentDate = new Date();
  
  // Calculate next payment date
  const nextInstallment = await Installment.findOne({
    loanAccount: installment.loanAccount._id,
    status: 'pending'
  }).sort('installmentNumber');
  
  if (nextInstallment) {
    loanAccount.nextPaymentDate = nextInstallment.dueDate;
  }
  
  await loanAccount.save();

  // Create transaction
  await Transaction.create({
    loanAccount: installment.loanAccount._id,
    customer: installment.customer._id,
    installment: installment._id,
    type: 'installment_payment',
    amount: paidAmount,
    paymentMethod,
    paymentReference,
    description: `Payment for installment #${installment.installmentNumber}`,
    status: 'completed',
    processedBy: req.user._id,
    notes: remarks
  });

  res.json({
    message: 'Payment processed successfully',
    installment,
    nextPaymentDate: loanAccount.nextPaymentDate
  });
});

// @desc    Get installments for loan account
// @route   GET /api/installments/loan-account/:loanAccountId
// @access  Private
const getInstallmentsByLoanAccount = asyncHandler(async (req, res) => {
  const loanAccount = await LoanAccount.findById(req.params.loanAccountId);

  if (!loanAccount) {
    res.status(404);
    throw new Error('Loan account not found');
  }

  // Check if user has permission
  if (req.user.role === 'customer' && 
      loanAccount.customer.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view these installments');
  }

  const installments = await Installment.find({ loanAccount: req.params.loanAccountId })
    .sort('installmentNumber');

  res.json(installments);
});

// @desc    Get customer installments
// @route   GET /api/installments/customer
// @access  Private
const getCustomerInstallments = asyncHandler(async (req, res) => {
  const { status, startDate, endDate } = req.query;
  const query = { customer: req.user._id };

  if (status) {
    query.status = status;
  }

  if (startDate && endDate) {
    query.dueDate = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  const installments = await Installment.find(query)
    .populate('loanAccount')
    .sort({ dueDate: 1 });

  res.json(installments);
});

// @desc    Get overdue installments
// @route   GET /api/installments/overdue
// @access  Private/Admin
const getOverdueInstallments = asyncHandler(async (req, res) => {
  const overdueInstallments = await Installment.find({
    status: { $in: ['pending', 'partial'] },
    dueDate: { $lt: new Date() }
  })
    .populate('customer', 'firstName lastName email phone')
    .populate('loanAccount', 'accountNumber principalAmount')
    .sort({ dueDate: 1 });

  res.json(overdueInstallments);
});

// @desc    Update installment due date
// @route   PUT /api/installments/:id/due-date
// @access  Private/Admin
const updateInstallmentDueDate = asyncHandler(async (req, res) => {
  const { dueDate } = req.body;
  const installment = await Installment.findById(req.params.id);

  if (!installment) {
    res.status(404);
    throw new Error('Installment not found');
  }

  installment.dueDate = new Date(dueDate);
  await installment.save();

  res.json(installment);
});

// @desc    Waive installment or late fee
// @route   POST /api/installments/:id/waive
// @access  Private/Admin
const waiveInstallment = asyncHandler(async (req, res) => {
  const { waiveType, reason } = req.body;
  const installment = await Installment.findById(req.params.id);

  if (!installment) {
    res.status(404);
    throw new Error('Installment not found');
  }

  if (waiveType === 'late_fee') {
    installment.lateFee = 0;
    installment.paidLateFee = 0;
    installment.remarks = `Late fee waived: ${reason}`;
  } else if (waiveType === 'full') {
    installment.status = 'waived';
    installment.remarks = `Installment waived: ${reason}`;
  }

  await installment.save();

  // Create transaction record
  await Transaction.create({
    loanAccount: installment.loanAccount,
    customer: installment.customer,
    installment: installment._id,
    type: 'installment_payment',
    amount: 0,
    paymentMethod: 'waived',
    description: `${waiveType} waived: ${reason}`,
    status: 'completed',
    processedBy: req.user._id
  });

  res.json({ message: `${waiveType} waived successfully`, installment });
});

// @desc    Get payment statistics
// @route   GET /api/installments/stats
// @access  Private/Admin
const getPaymentStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const matchStage = {};

  if (startDate && endDate) {
    matchStage.paidDate = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  const stats = await Installment.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$paidAmount' }
      }
    }
  ]);

  const totalPayments = await Installment.aggregate([
    { $match: { paidDate: { $exists: true } } },
    {
      $group: {
        _id: null,
        totalPaid: { $sum: '$paidAmount' },
        totalLateFees: { $sum: '$paidLateFee' },
        averagePayment: { $avg: '$paidAmount' }
      }
    }
  ]);

  res.json({
    stats,
    totalPayments: totalPayments[0] || {}
  });
});

module.exports = {
  payInstallment,
  getInstallmentsByLoanAccount,
  getCustomerInstallments,
  getOverdueInstallments,
  updateInstallmentDueDate,
  waiveInstallment,
  getPaymentStats
};