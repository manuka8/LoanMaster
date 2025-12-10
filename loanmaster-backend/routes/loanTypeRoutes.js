const express = require('express');
const router = express.Router();
const {
  createLoanType,
  getLoanTypes,
  getLoanTypeById,
  updateLoanType,
  deleteLoanType,
  addInterestRate,
  updateInterestRate,
  deleteInterestRate
} = require('../controllers/loanTypeController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes (for customers to view active loan types)
router.route('/')
  .get(protect, getLoanTypes);

router.route('/:id')
  .get(protect, getLoanTypeById);

// Admin routes
router.route('/')
  .post(protect, admin, createLoanType);

router.route('/:id')
  .put(protect, admin, updateLoanType)
  .delete(protect, admin, deleteLoanType);

// Interest rate routes
router.route('/:id/interest-rates')
  .post(protect, admin, addInterestRate);

router.route('/:id/interest-rates/:rateId')
  .put(protect, admin, updateInterestRate)
  .delete(protect, admin, deleteInterestRate);

module.exports = router;
