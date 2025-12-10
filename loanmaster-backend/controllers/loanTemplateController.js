const asyncHandler = require('express-async-handler');
const LoanTemplate = require('../models/LoanTemplate');
const LoanType = require('../models/LoanType');

// @desc    Create new loan template
// @route   POST /api/loan-templates
// @access  Private/Admin
const createLoanTemplate = asyncHandler(async (req, res) => {
  const {
    name,
    code,
    loanType,
    description,
    amount,
    duration,
    durationUnit,
    interestRate,
    installmentFrequency,
    installmentAmount,
    gracePeriod,
    collateralRequired,
    collateralDetails,
    insuranceRequired,
    insuranceAmount,
    fees
  } = req.body;

  // Check if template exists
  const templateExists = await LoanTemplate.findOne({ 
    $or: [{ name }, { code }] 
  });

  if (templateExists) {
    res.status(400);
    throw new Error('Loan template with this name or code already exists');
  }

  // Verify loan type exists
  const loanTypeExists = await LoanType.findById(loanType);
  if (!loanTypeExists) {
    res.status(404);
    throw new Error('Loan type not found');
  }

  const loanTemplate = await LoanTemplate.create({
    name,
    code,
    loanType,
    description,
    amount,
    duration,
    durationUnit,
    interestRate,
    installmentFrequency,
    installmentAmount,
    gracePeriod,
    collateralRequired,
    collateralDetails,
    insuranceRequired,
    insuranceAmount,
    fees,
    createdBy: req.user._id
  });

  res.status(201).json(loanTemplate);
});

// @desc    Get all loan templates
// @route   GET /api/loan-templates
// @access  Private
const getLoanTemplates = asyncHandler(async (req, res) => {
  const { isActive, loanType } = req.query;
  const query = {};
  
  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }
  
  if (loanType) {
    query.loanType = loanType;
  }
  
  const loanTemplates = await LoanTemplate.find(query)
    .populate('loanType', 'name code')
    .populate('createdBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
  
  res.json(loanTemplates);
});

// @desc    Get single loan template
// @route   GET /api/loan-templates/:id
// @access  Private
const getLoanTemplateById = asyncHandler(async (req, res) => {
  const loanTemplate = await LoanTemplate.findById(req.params.id)
    .populate('loanType')
    .populate('createdBy', 'firstName lastName email');

  if (loanTemplate) {
    res.json(loanTemplate);
  } else {
    res.status(404);
    throw new Error('Loan template not found');
  }
});

// @desc    Update loan template
// @route   PUT /api/loan-templates/:id
// @access  Private/Admin
const updateLoanTemplate = asyncHandler(async (req, res) => {
  const loanTemplate = await LoanTemplate.findById(req.params.id);

  if (!loanTemplate) {
    res.status(404);
    throw new Error('Loan template not found');
  }

  // Check if name or code already exists (excluding current template)
  if (req.body.name || req.body.code) {
    const existingTemplate = await LoanTemplate.findOne({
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

    if (existingTemplate) {
      res.status(400);
      throw new Error('Loan template with this name or code already exists');
    }
  }

  Object.keys(req.body).forEach(key => {
    if (key !== 'createdBy') {
      loanTemplate[key] = req.body[key];
    }
  });

  const updatedTemplate = await loanTemplate.save();
  res.json(updatedTemplate);
});

// @desc    Delete loan template
// @route   DELETE /api/loan-templates/:id
// @access  Private/Admin
const deleteLoanTemplate = asyncHandler(async (req, res) => {
  const loanTemplate = await LoanTemplate.findById(req.params.id);

  if (loanTemplate) {
    // Soft delete by setting isActive to false
    loanTemplate.isActive = false;
    await loanTemplate.save();
    res.json({ message: 'Loan template deactivated' });
  } else {
    res.status(404);
    throw new Error('Loan template not found');
  }
});

// @desc    Get loan templates by loan type
// @route   GET /api/loan-templates/loan-type/:loanTypeId
// @access  Private
const getTemplatesByLoanType = asyncHandler(async (req, res) => {
  const templates = await LoanTemplate.find({
    loanType: req.params.loanTypeId,
    isActive: true
  })
    .populate('loanType', 'name code')
    .sort({ createdAt: -1 });

  res.json(templates);
});

module.exports = {
  createLoanTemplate,
  getLoanTemplates,
  getLoanTemplateById,
  updateLoanTemplate,
  deleteLoanTemplate,
  getTemplatesByLoanType
};