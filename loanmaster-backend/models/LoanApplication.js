const mongoose = require('mongoose');

const loanApplicationSchema = mongoose.Schema(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
    requestedAmount: {
      type: Number,
      required: true,
      min: 0
    },
    requestedDuration: {
      type: Number,
      required: true,
      min: 1
    },
    requestedDurationUnit: {
      type: String,
      enum: ['days', 'months', 'years'],
      default: 'months'
    },
    purpose: {
      type: String,
      required: true,
      enum: [
        'business',
        'education',
        'medical',
        'personal',
        'home_improvement',
        'debt_consolidation',
        'vehicle',
        'wedding',
        'other'
      ]
    },
    purposeDescription: {
      type: String,
      required: true
    },
    employmentDetails: {
      companyName: String,
      jobTitle: String,
      monthlyIncome: Number,
      employmentDuration: String
    },
    financialDetails: {
      monthlyExpenses: Number,
      otherLoanPayments: Number,
      savingsAmount: Number
    },
    collateralDetails: {
      type: String,
      default: ''
    },
    coApplicant: {
      name: String,
      relationship: String,
      phone: String,
      income: Number
    },
    documents: [{
      name: String,
      url: String,
      uploadedAt: Date
    }],
    status: {
      type: String,
      enum: [
        'pending',
        'under_review',
        'approved',
        'rejected',
        'cancelled',
        'document_pending'
      ],
      default: 'pending'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewNotes: [{
      note: String,
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      reviewedAt: Date
    }],
    approvedAmount: {
      type: Number,
      min: 0
    },
    approvedDuration: {
      type: Number,
      min: 1
    },
    approvedInterestRate: {
      type: Number,
      min: 0,
      max: 100
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    rejectionReason: String,
    disbursementDate: Date
  },
  {
    timestamps: true
  }
);

// Generate application number before saving
loanApplicationSchema.pre('save', async function(next) {
  if (!this.applicationNumber) {
    const count = await mongoose.model('LoanApplication').countDocuments();
    this.applicationNumber = `APP${Date.now().toString().slice(-8)}${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

const LoanApplication = mongoose.model('LoanApplication', loanApplicationSchema);

module.exports = LoanApplication;