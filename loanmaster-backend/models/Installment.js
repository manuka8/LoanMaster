const mongoose = require('mongoose');

const installmentSchema = mongoose.Schema(
  {
    loanAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanAccount',
      required: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    installmentNumber: {
      type: Number,
      required: true,
      min: 1
    },
    dueDate: {
      type: Date,
      required: true
    },
    dueAmount: {
      type: Number,
      required: true,
      min: 0
    },
    principalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    interestAmount: {
      type: Number,
      required: true,
      min: 0
    },
    fees: [{
      name: String,
      amount: Number
    }],
    paidDate: Date,
    paidAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'bank_transfer', 'check', 'online_payment', 'mobile_payment']
    },
    paymentReference: String,
    status: {
      type: String,
      enum: ['pending', 'paid', 'overdue', 'partial', 'waived'],
      default: 'pending'
    },
    lateFee: {
      type: Number,
      default: 0,
      min: 0
    },
    paidLateFee: {
      type: Number,
      default: 0,
      min: 0
    },
    remarks: String,
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// Index for efficient querying
installmentSchema.index({ loanAccount: 1, installmentNumber: 1 });
installmentSchema.index({ customer: 1, status: 1 });
installmentSchema.index({ dueDate: 1, status: 1 });

const Installment = mongoose.model('Installment', installmentSchema);

module.exports = Installment;