// This is an alternative approach with individual serverless functions
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const connectDB = async () => {
  if (!mongoose.connection.readyState) {
    await mongoose.connect(process.env.MONGODB_URI);
  }
};

const app = express();
app.use(cors());
app.use(express.json());

// Import auth controller
const { registerUser, loginUser } = require('../controllers/authController');

// Routes
app.post('/api/auth/register', registerUser);
app.post('/api/auth/login', loginUser);

module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};