const express = require('express');
const router = express.Router();
const {
  createLoanAccount,
  getLoanAccounts,
  getLoanAccountById,
  updateLoanAccountStatus,
  getLoanAccountSummary,
  getCustomerLoanAccounts
} = require('../controllers/loanAccountController');
const { protect, admin, customer } = require('../middleware/authMiddleware');

// Customer routes
router.route('/')
  .get(protect, getLoanAccounts);

router.route('/:id')
  .get(protect, getLoanAccountById);

router.route('/:id/summary')
  .get(protect, getLoanAccountSummary);

// Admin routes
router.route('/')
  .post(protect, admin, createLoanAccount);

router.route('/customer/:customerId')
  .get(protect, admin, getCustomerLoanAccounts);

router.route('/:id/status')
  .put(protect, admin, updateLoanAccountStatus);

module.exports = router;