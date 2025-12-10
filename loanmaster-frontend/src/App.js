import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Common Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Profile from './components/auth/Profile';

// Admin Components
import AdminDashboard from './components/admin/Dashboard';
import LoanTypeManager from './components/admin/LoanTypeManager';
import LoanTemplateManager from './components/admin/LoanTemplateManager';
import LoanApplications from './components/admin/LoanApplications';
import LoanAccounts from './components/admin/LoanAccounts';
import UsersManager from './components/admin/UsersManager';

// Customer Components
import CustomerDashboard from './components/customer/Dashboard';
import ApplyLoan from './components/customer/ApplyLoan';
import MyLoans from './components/customer/MyLoans';
import MyApplications from './components/customer/MyApplications';
import Installments from './components/customer/Installments';
import Payments from './components/customer/Payments';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Header />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Customer Routes */}
              <Route path="/customer" element={
                <ProtectedRoute role="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/customer/apply-loan" element={
                <ProtectedRoute role="customer">
                  <ApplyLoan />
                </ProtectedRoute>
              } />
              <Route path="/customer/my-loans" element={
                <ProtectedRoute role="customer">
                  <MyLoans />
                </ProtectedRoute>
              } />
              <Route path="/customer/my-applications" element={
                <ProtectedRoute role="customer">
                  <MyApplications />
                </ProtectedRoute>
              } />
              <Route path="/customer/installments" element={
                <ProtectedRoute role="customer">
                  <Installments />
                </ProtectedRoute>
              } />
              <Route path="/customer/payments" element={
                <ProtectedRoute role="customer">
                  <Payments />
                </ProtectedRoute>
              } />
              <Route path="/customer/profile" element={
                <ProtectedRoute role="customer">
                  <Profile />
                </ProtectedRoute>
              } />

              {/* Protected Admin Routes */}
              <Route path="/admin" element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/loan-types" element={
                <ProtectedRoute role="admin">
                  <LoanTypeManager />
                </ProtectedRoute>
              } />
              <Route path="/admin/loan-templates" element={
                <ProtectedRoute role="admin">
                  <LoanTemplateManager />
                </ProtectedRoute>
              } />
              <Route path="/admin/applications" element={
                <ProtectedRoute role="admin">
                  <LoanApplications />
                </ProtectedRoute>
              } />
              <Route path="/admin/loan-accounts" element={
                <ProtectedRoute role="admin">
                  <LoanAccounts />
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute role="admin">
                  <UsersManager />
                </ProtectedRoute>
              } />
              <Route path="/admin/profile" element={
                <ProtectedRoute role="admin">
                  <Profile />
                </ProtectedRoute>
              } />

              {/* Common Protected Routes */}
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />

              {/* Redirects */}
              <Route path="/dashboard" element={<Navigate to="/customer" replace />} />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;