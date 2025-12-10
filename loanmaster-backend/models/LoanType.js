const mongoose = require('mongoose');

const interestRateSchema = new mongoose.Schema({
  duration: {
    type: Number,
    required: true,
    min: 1,
    max: 360 // 30 years in months
  },
  durationUnit: {
    type: String,
    enum: ['days', 'months', 'years'],
    default: 'months'
  },
  interestRate: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  compoundingFrequency: {
    type: String,
    enum: ['daily', 'monthly', 'quarterly', 'yearly'],
    default: 'monthly'
  }
});

const loanTypeSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add loan type name'],
      unique: true,
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Please add loan type code'],
      unique: true,
      uppercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please add description']
    },
    interestRates: [interestRateSchema],
    minLoanAmount: {
      type: Number,
      required: true,
      min: 0
    },
    maxLoanAmount: {
      type: Number,
      required: true,
      min: 0
    },
    minDuration: {
      type: Number,
      required: true,
      min: 1
    },
    maxDuration: {
      type: Number,
      required: true,
      min: 1
    },
    durationUnit: {
      type: String,
      enum: ['days', 'months', 'years'],
      default: 'months'
    },
    processingFee: {
      type: Number,
      default: 0,
      min: 0
    },
    lateFee: {
      type: Number,
      default: 0,
      min: 0
    },
    earlyRepaymentFee: {
      type: Number,
      default: 0,
      min: 0
    },
    eligibilityCriteria: {
      minAge: {
        type: Number,
        default: 18
      },
      maxAge: {
        type: Number,
        default: 65
      },
      minIncome: {
        type: Number,
        default: 0
      },
      creditScore: {
        type: Number,
        default: 0
      }
    },
    requiredDocuments: [{
      type: String
    }],
    isActive: {
      type: Boolean,
      default: true
    },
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

const LoanType = mongoose.model('LoanType', loanTypeSchema);

module.exports = LoanType;