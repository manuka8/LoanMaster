const express = require('express');
const router = express.Router();
const {
  payInstallment,
  getInstallmentsByLoanAccount,
  getCustomerInstallments,
  getOverdueInstallments,
  updateInstallmentDueDate,
  waiveInstallment,
  getPaymentStats
} = require('../controllers/installmentController');
const { protect, admin, customer } = require('../middleware/authMiddleware');

// Customer routes
router.route('/customer')
  .get(protect, customer, getCustomerInstallments);

router.route('/:id/pay')
  .post(protect, payInstallment);

// Shared routes
router.route('/loan-account/:loanAccountId')
  .get(protect, getInstallmentsByLoanAccount);

// Admin routes
router.route('/overdue')
  .get(protect, admin, getOverdueInstallments);

router.route('/stats')
  .get(protect, admin, getPaymentStats);

router.route('/:id/due-date')
  .put(protect, admin, updateInstallmentDueDate);

router.route('/:id/waive')
  .post(protect, admin, waiveInstallment);

module.exports = router;