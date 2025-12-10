const mongoose = require('mongoose');

const loanTemplateSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add template name'],
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Please add template code'],
      unique: true,
      uppercase: true,
      trim: true
    },
    loanType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanType',
      required: true
    },
    description: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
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
    interestRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    installmentFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'bi-weekly', 'monthly', 'quarterly'],
      default: 'monthly'
    },
    installmentAmount: {
      type: Number,
      required: true,
      min: 0
    },
    gracePeriod: {
      type: Number,
      default: 0,
      min: 0
    },
    collateralRequired: {
      type: Boolean,
      default: false
    },
    collateralDetails: {
      type: String
    },
    insuranceRequired: {
      type: Boolean,
      default: false
    },
    insuranceAmount: {
      type: Number,
      default: 0
    },
    fees: [{
      name: String,
      amount: Number,
      description: String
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

const LoanTemplate = mongoose.model('LoanTemplate', loanTemplateSchema);

module.exports = LoanTemplate;