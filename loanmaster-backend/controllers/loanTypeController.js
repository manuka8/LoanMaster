const asyncHandler = require('express-async-handler');
const LoanType = require('../models/LoanType');

// @desc    Create new loan type
// @route   POST /api/loan-types
// @access  Private/Admin
const createLoanType = asyncHandler(async (req, res) => {
  const {
    name,
    code,
    description,
    interestRates,
    minLoanAmount,
    maxLoanAmount,
    minDuration,
    maxDuration,
    durationUnit,
    processingFee,
    lateFee,
    earlyRepaymentFee,
    eligibilityCriteria,
    requiredDocuments
  } = req.body;

  // Check if loan type exists
  const loanTypeExists = await LoanType.findOne({ 
    $or: [{ name }, { code }] 
  });

  if (loanTypeExists) {
    res.status(400);
    throw new Error('Loan type with this name or code already exists');
  }

  const loanType = await LoanType.create({
    name,
    code,
    description,
    interestRates,
    minLoanAmount,
    maxLoanAmount,
    minDuration,
    maxDuration,
    durationUnit,
    processingFee,
    lateFee,
    earlyRepaymentFee,
    eligibilityCriteria,
    requiredDocuments,
    createdBy: req.user._id
  });

  res.status(201).json(loanType);
});

// @desc    Get all loan types
// @route   GET /api/loan-types
// @access  Private
const getLoanTypes = asyncHandler(async (req, res) => {
  const { isActive } = req.query;
  const query = {};
  
  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }
  
  const loanTypes = await LoanType.find(query)
    .populate('createdBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
  
  res.json(loanTypes);
});

// @desc    Get single loan type
// @route   GET /api/loan-types/:id
// @access  Private
const getLoanTypeById = asyncHandler(async (req, res) => {
  const loanType = await LoanType.findById(req.params.id)
    .populate('createdBy', 'firstName lastName email');

  if (loanType) {
    res.json(loanType);
  } else {
    res.status(404);
    throw new Error('Loan type not found');
  }
});

// @desc    Update loan type
// @route   PUT /api/loan-types/:id
// @access  Private/Admin
const updateLoanType = asyncHandler(async (req, res) => {
  const loanType = await LoanType.findById(req.params.id);

  if (!loanType) {
    res.status(404);
    throw new Error('Loan type not found');
  }

  // Check if name or code already exists (excluding current loan type)
  if (req.body.name || req.body.code) {
    const existingLoanType = await LoanType.findOne({
      $and: [
        { _id: { $ne: req.params.id } },
        {
          $or: [
            { name: req.body.name },
            { code: req.body.code }
          ]
        }
      ]
    });

    if (existingLoanType) {
      res.status(400);
      throw new Error('Loan type with this name or code already exists');
    }
  }

  Object.keys(req.body).forEach(key => {
    if (key !== 'createdBy') {
      loanType[key] = req.body[key];
    }
  });

  const updatedLoanType = await loanType.save();
  res.json(updatedLoanType);
});

// @desc    Delete loan type
// @route   DELETE /api/loan-types/:id
// @access  Private/Admin
const deleteLoanType = asyncHandler(async (req, res) => {
  const loanType = await LoanType.findById(req.params.id);

  if (loanType) {
    // Soft delete by setting isActive to false
    loanType.isActive = false;
    await loanType.save();
    res.json({ message: 'Loan type deactivated' });
  } else {
    res.status(404);
    throw new Error('Loan type not found');
  }
});

// @desc    Add interest rate to loan type
// @route   POST /api/loan-types/:id/interest-rates
// @access  Private/Admin
const addInterestRate = asyncHandler(async (req, res) => {
  const { duration, durationUnit, interestRate, compoundingFrequency } = req.body;
  const loanType = await LoanType.findById(req.params.id);

  if (!loanType) {
    res.status(404);
    throw new Error('Loan type not found');
  }

  // Check if interest rate for this duration already exists
  const existingRate = loanType.interestRates.find(
    rate => rate.duration === duration && rate.durationUnit === durationUnit
  );

  if (existingRate) {
    res.status(400);
    throw new Error('Interest rate for this duration already exists');
  }

  loanType.interestRates.push({
    duration,
    durationUnit,
    interestRate,
    compoundingFrequency
  });

  await loanType.save();
  res.status(201).json(loanType);
});

// @desc    Update interest rate
// @route   PUT /api/loan-types/:id/interest-rates/:rateId
// @access  Private/Admin
const updateInterestRate = asyncHandler(async (req, res) => {
  const loanType = await LoanType.findById(req.params.id);

  if (!loanType) {
    res.status(404);
    throw new Error('Loan type not found');
  }

  const rateIndex = loanType.interestRates.findIndex(
    rate => rate._id.toString() === req.params.rateId
  );

  if (rateIndex === -1) {
    res.status(404);
    throw new Error('Interest rate not found');
  }

  Object.keys(req.body).forEach(key => {
    loanType.interestRates[rateIndex][key] = req.body[key];
  });

  await loanType.save();
  res.json(loanType);
});

// @desc    Delete interest rate
// @route   DELETE /api/loan-types/:id/interest-rates/:rateId
// @access  Private/Admin
const deleteInterestRate = asyncHandler(async (req, res) => {
  const loanType = await LoanType.findById(req.params.id);

  if (!loanType) {
    res.status(404);
    throw new Error('Loan type not found');
  }

  loanType.interestRates = loanType.interestRates.filter(
    rate => rate._id.toString() !== req.params.rateId
  );

  await loanType.save();
  res.json({ message: 'Interest rate removed' });
});

module.exports = {
  createLoanType,
  getLoanTypes,
  getLoanTypeById,
  updateLoanType,
  deleteLoanType,
  addInterestRate,
  updateInterestRate,
  deleteInterestRate
};