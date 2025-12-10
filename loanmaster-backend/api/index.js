const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('../routes/authRoutes');
const loanTypeRoutes = require('../routes/loanTypeRoutes');
const loanTemplateRoutes = require('../routes/loanTemplateRoutes');
const loanApplicationRoutes = require('../routes/loanApplicationRoutes');
const loanAccountRoutes = require('../routes/loanAccountRoutes');
const installmentRoutes = require('../routes/installmentRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    process.exit(1);
  }
};

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/loan-types', loanTypeRoutes);
app.use('/api/loan-templates', loanTemplateRoutes);
app.use('/api/loan-applications', loanApplicationRoutes);
app.use('/api/loan-accounts', loanAccountRoutes);
app.use('/api/installments', installmentRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    message: 'LoanMaster API is running',
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'LoanMaster API',
    version: '1.0.0',
    docs: 'https://your-vercel-url.vercel.app/api-docs'
  });
});

// Error handling middleware
const { notFound, errorHandler } = require('../middleware/errorMiddleware');
app.use(notFound);
app.use(errorHandler);

// Export for Vercel serverless
module.exports = async (req, res) => {
  // Connect to DB on first request
  if (!mongoose.connection.readyState) {
    await connectDB();
  }
  
  return app(req, res);
};