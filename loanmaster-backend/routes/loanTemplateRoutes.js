const express = require('express');
const router = express.Router();
const {
  createLoanTemplate,
  getLoanTemplates,
  getLoanTemplateById,
  updateLoanTemplate,
  deleteLoanTemplate,
  getTemplatesByLoanType
} = require('../controllers/loanTemplateController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes (for customers to view active templates)
router.route('/')
  .get(protect, getLoanTemplates);

router.route('/:id')
  .get(protect, getLoanTemplateById);

router.route('/loan-type/:loanTypeId')
  .get(protect, getTemplatesByLoanType);

// Admin routes
router.route('/')
  .post(protect, admin, createLoanTemplate);

router.route('/:id')
  .put(protect, admin, updateLoanTemplate)
  .delete(protect, admin, deleteLoanTemplate);

module.exports = router;