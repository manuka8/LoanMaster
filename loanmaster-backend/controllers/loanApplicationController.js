const asyncHandler = require('express-async-handler');
const LoanApplication = require('../models/LoanApplication');
const LoanType = require('../models/LoanType');
const LoanTemplate = require('../models/LoanTemplate');
const User = require('../models/User');

// @desc    Create new loan application
// @route   POST /api/loan-applications
// @access  Private/Customer
const createLoanApplication = asyncHandler(async (req, res) => {
  const {
    loanType,
    loanTemplate,
    requestedAmount,
    requestedDuration,
    requestedDurationUnit,
    purpose,
    purposeDescription,
    employmentDetails,
    financialDetails,
    collateralDetails,
    coApplicant,
    documents
  } = req.body;

  // Verify loan type exists and is active
  const loanTypeDoc = await LoanType.findOne({
    _id: loanType,
    isActive: true
  });

  if (!loanTypeDoc) {
    res.status(404);
    throw new Error('Loan type not found or inactive');
  }

  // Verify loan template exists and matches loan type (if provided)
  if (loanTemplate) {
    const loanTemplateDoc = await LoanTemplate.findOne({
      _id: loanTemplate,
      loanType: loanType,
      isActive: true
    });

    if (!loanTemplateDoc) {
      res.status(404);
      throw new Error('Loan template not found or does not match loan type');
    }
  }

  // Check if requested amount is within loan type limits
  if (requestedAmount < loanTypeDoc.minLoanAmount || 
      requestedAmount > loanTypeDoc.maxLoanAmount) {
    res.status(400);
    throw new Error(
      `Requested amount must be between ${loanTypeDoc.minLoanAmount} and ${loanTypeDoc.maxLoanAmount}`
    );
  }

  // Check if requested duration is within loan type limits
  if (requestedDuration < loanTypeDoc.minDuration || 
      requestedDuration > loanTypeDoc.maxDuration) {
    res.status(400);
    throw new Error(
      `Requested duration must be between ${loanTypeDoc.minDuration} and ${loanTypeDoc.maxDuration} ${loanTypeDoc.durationUnit}`
    );
  }

  const loanApplication = await LoanApplication.create({
    customer: req.user._id,
    loanType,
    loanTemplate,
    requestedAmount,
    requestedDuration,
    requestedDurationUnit: requestedDurationUnit || loanTypeDoc.durationUnit,
    purpose,
    purposeDescription,
    employmentDetails: employmentDetails || req.user.employmentDetails,
    financialDetails,
    collateralDetails,
    coApplicant,
    documents,
    status: 'pending'
  });

  res.status(201).json(loanApplication);
});

// @desc    Get all loan applications (Admin) or user's applications (Customer)
// @route   GET /api/loan-applications
// @access  Private
const getLoanApplications = asyncHandler(async (req, res) => {
  let query = {};
  
  // If user is customer, only show their applications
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
  
  const loanApplications = await LoanApplication.find(query)
    .populate('customer', 'firstName lastName email phone')
    .populate('loanType', 'name code')
    .populate('loanTemplate', 'name code')
    .populate('assignedTo', 'firstName lastName email')
    .populate('approvedBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
  
  res.json(loanApplications);
});

// @desc    Get single loan application
// @route   GET /api/loan-applications/:id
// @access  Private
const getLoanApplicationById = asyncHandler(async (req, res) => {
  const loanApplication = await LoanApplication.findById(req.params.id)
    .populate('customer', 'firstName lastName email phone dateOfBirth address employmentDetails identification')
    .populate('loanType')
    .populate('loanTemplate')
    .populate('assignedTo', 'firstName lastName email')
    .populate('approvedBy', 'firstName lastName email')
    .populate('reviewNotes.reviewedBy', 'firstName lastName email');

  if (!loanApplication) {
    res.status(404);
    throw new Error('Loan application not found');
  }

  // Check if user has permission to view this application
  if (req.user.role === 'customer' && 
      loanApplication.customer._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view this application');
  }

  res.json(loanApplication);
});

// @desc    Update loan application status (Admin only)
// @route   PUT /api/loan-applications/:id/status
// @access  Private/Admin
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, rejectionReason, approvedAmount, approvedDuration, approvedInterestRate } = req.body;
  const loanApplication = await LoanApplication.findById(req.params.id);

  if (!loanApplication) {
    res.status(404);
    throw new Error('Loan application not found');
  }

  // Update status
  loanApplication.status = status;

  // Add review note
  if (req.body.note) {
    loanApplication.reviewNotes.push({
      note: req.body.note,
      reviewedBy: req.user._id,
      reviewedAt: new Date()
    });
  }

  // Handle approval
  if (status === 'approved') {
    loanApplication.approvedAmount = approvedAmount || loanApplication.requestedAmount;
    loanApplication.approvedDuration = approvedDuration || loanApplication.requestedDuration;
    loanApplication.approvedInterestRate = approvedInterestRate;
    loanApplication.approvedBy = req.user._id;
    loanApplication.approvedAt = new Date();
  }

  // Handle rejection
  if (status === 'rejected' && rejectionReason) {
    loanApplication.rejectionReason = rejectionReason;
  }

  // Handle assignment
  if (status === 'under_review' && !loanApplication.assignedTo) {
    loanApplication.assignedTo = req.user._id;
  }

  const updatedApplication = await loanApplication.save();
  res.json(updatedApplication);
});

// @desc    Add document to loan application
// @route   POST /api/loan-applications/:id/documents
// @access  Private
const addDocument = asyncHandler(async (req, res) => {
  const { name, url } = req.body;
  const loanApplication = await LoanApplication.findById(req.params.id);

  if (!loanApplication) {
    res.status(404);
    throw new Error('Loan application not found');
  }

  // Check if user has permission
  if (req.user.role === 'customer' && 
      loanApplication.customer.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to add documents to this application');
  }

  loanApplication.documents.push({
    name,
    url,
    uploadedAt: new Date()
  });

  // Update status if documents were pending
  if (loanApplication.status === 'document_pending') {
    loanApplication.status = 'pending';
  }

  const updatedApplication = await loanApplication.save();
  res.json(updatedApplication);
});

// @desc    Get loan application statistics
// @route   GET /api/loan-applications/stats
// @access  Private/Admin
const getApplicationStats = asyncHandler(async (req, res) => {
  const stats = await LoanApplication.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$requestedAmount' }
      }
    }
  ]);

  const totalApplications = await LoanApplication.countDocuments();
  const totalRequestedAmount = await LoanApplication.aggregate([
    { $group: { _id: null, total: { $sum: '$requestedAmount' } } }
  ]);

  res.json({
    stats,
    totalApplications,
    totalRequestedAmount: totalRequestedAmount[0]?.total || 0
  });
});

module.exports = {
  createLoanApplication,
  getLoanApplications,
  getLoanApplicationById,
  updateApplicationStatus,
  addDocument,
  getApplicationStats
};