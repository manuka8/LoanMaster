const mongoose = require('mongoose');

const loanAccountSchema = mongoose.Schema(
  {
    accountNumber: {
      type: String,
      required: true,
      unique: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    loanApplication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanApplication',
      required: true
    },
    loanType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanType',
      required: true
    },
    loanTemplate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanTemplate'
    },
    principalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    interestRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    durationUnit: {
      type: String,
      enum: ['days', 'months', 'years'],
      default: 'months'
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    installmentAmount: {
      type: Number,
      required: true,
      min: 0
    },
    installmentFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'bi-weekly', 'monthly', 'quarterly'],
      default: 'monthly'
    },
    totalInstallments: {
      type: Number,
      required: true,
      min: 1
    },
    paidInstallments: {
      type: Number,
      default: 0
    },
    remainingInstallments: {
      type: Number,
      required: true,
      min: 0
    },
    paidAmount: {
      type: Number,
      default: 0
    },
    remainingAmount: {
      type: Number,
      required: true,
      min: 0
    },
    interestAmount: {
      type: Number,
      required: true,
      min: 0
    },
    totalPayableAmount: {
      type: Number,
      required: true,
      min: 0
    },
    fees: [{
      name: String,
      amount: Number,
      paid: {
        type: Boolean,
        default: false
      }
    }],
    status: {
      type: String,
      enum: [
        'active',
        'closed',
        'defaulted',
        'written_off',
        'settled',
        'overdue'
      ],
      default: 'active'
    },
    lastPaymentDate: Date,
    nextPaymentDate: Date,
    gracePeriodEnds: Date,
    collateralDetails: String,
    insuranceDetails: String,
    guarantorDetails: [{
      name: String,
      phone: String,
      relationship: String,
      address: String
    }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Generate account number before saving
loanAccountSchema.pre('save', async function(next) {
  if (!this.accountNumber) {
    const count = await mongoose.model('LoanAccount').countDocuments();
    this.accountNumber = `LN${Date.now().toString().slice(-8)}${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

// Calculate remaining amount
loanAccountSchema.pre('save', function(next) {
  if (this.isModified('paidAmount')) {
    this.remainingAmount = this.totalPayableAmount - this.paidAmount;
    this.remainingInstallments = Math.ceil(this.remainingAmount / this.installmentAmount);
  }
  next();
});

const LoanAccount = mongoose.model('LoanAccount', loanAccountSchema);

module.exports = LoanAccount;