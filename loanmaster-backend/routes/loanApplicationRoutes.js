const express = require('express');
const router = express.Router();
const {
  createLoanApplication,
  getLoanApplications,
  getLoanApplicationById,
  updateApplicationStatus,
  addDocument,
  getApplicationStats
} = require('../controllers/loanApplicationController');
const { protect, admin, customer } = require('../middleware/authMiddleware');

// Customer routes
router.route('/')
  .post(protect, customer, createLoanApplication)
  .get(protect, getLoanApplications);

router.route('/:id')
  .get(protect, getLoanApplicationById);

router.route('/:id/documents')
  .post(protect, addDocument);

// Admin routes
router.route('/:id/status')
  .put(protect, admin, updateApplicationStatus);

router.route('/stats')
  .get(protect, admin, getApplicationStats);

module.exports = router;