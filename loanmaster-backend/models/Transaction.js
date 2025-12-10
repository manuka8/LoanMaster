const mongoose = require('mongoose');

const transactionSchema = mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true
    },
    loanAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanAccount'
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    installment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Installment'
    },
    type: {
      type: String,
      enum: [
        'loan_disbursement',
        'installment_payment',
        'late_fee',
        'prepayment',
        'refund',
        'fee_payment'
      ],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'bank_transfer', 'check', 'online_payment', 'mobile_payment'],
      required: true
    },
    paymentReference: String,
    description: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    receiptUrl: String,
    notes: String
  },
  {
    timestamps: true
  }
);

// Generate transaction ID before saving
transactionSchema.pre('save', async function(next) {
  if (!this.transactionId) {
    const count = await mongoose.model('Transaction').countDocuments();
    this.transactionId = `TXN${Date.now().toString().slice(-8)}${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;