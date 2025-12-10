import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section" style={{
        backgroundColor: '#007bff',
        color: 'white',
        padding: '100px 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>
            Welcome to LoanMaster
          </h1>
          <p style={{ fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto 30px' }}>
            Your trusted partner for all your loan management needs. 
            Apply for loans, track payments, and manage your finances with ease.
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            {isAuthenticated ? (
              <Link to="/customer" className="btn btn-light btn-lg">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-light btn-lg">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-outline-light btn-lg">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section" style={{ padding: '80px 0' }}>
        <div className="container">
          <h2 className="text-center mb-5">Why Choose LoanMaster?</h2>
          
          <div className="d-flex justify-between" style={{ gap: '30px', flexWrap: 'wrap' }}>
            <div className="card" style={{ flex: '1', minWidth: '250px' }}>
              <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '20px' }}>🚀</div>
              <h3 className="text-center">Quick Approval</h3>
              <p className="text-center">
                Get loan approvals within 24 hours with our streamlined process.
              </p>
            </div>
            
            <div className="card" style={{ flex: '1', minWidth: '250px' }}>
              <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '20px' }}>💰</div>
              <h3 className="text-center">Competitive Rates</h3>
              <p className="text-center">
                Enjoy the most competitive interest rates in the market.
              </p>
            </div>
            
            <div className="card" style={{ flex: '1', minWidth: '250px' }}>
              <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '20px' }}>🛡️</div>
              <h3 className="text-center">Secure & Safe</h3>
              <p className="text-center">
                Your data is protected with bank-level security encryption.
              </p>
            </div>
            
            <div className="card" style={{ flex: '1', minWidth: '250px' }}>
              <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '20px' }}>📱</div>
              <h3 className="text-center">Easy Management</h3>
              <p className="text-center">
                Manage all your loans and payments from one dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Loan Types Section */}
      <section className="loan-types-section" style={{ 
        backgroundColor: '#f8f9fa', 
        padding: '80px 0' 
      }}>
        <div className="container">
          <h2 className="text-center mb-5">Available Loan Types</h2>
          
          <div className="d-flex justify-between" style={{ gap: '20px', flexWrap: 'wrap' }}>
            {[
              { name: 'Personal Loan', desc: 'For personal needs', amount: 'Up to $50,000' },
              { name: 'Business Loan', desc: 'Grow your business', amount: 'Up to $200,000' },
              { name: 'Education Loan', desc: 'Invest in education', amount: 'Up to $100,000' },
              { name: 'Home Loan', desc: 'Buy your dream home', amount: 'Up to $500,000' },
              { name: 'Car Loan', desc: 'Get your vehicle', amount: 'Up to $100,000' },
              { name: 'Medical Loan', desc: 'Healthcare expenses', amount: 'Up to $75,000' },
            ].map((loan, index) => (
              <div key={index} className="card" style={{ flex: '1', minWidth: '250px' }}>
                <h3>{loan.name}</h3>
                <p>{loan.desc}</p>
                <p><strong>Amount:</strong> {loan.amount}</p>
                {!isAuthenticated && (
                  <Link to="/register" className="btn btn-primary mt-2">
                    Apply Now
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section" style={{ 
        backgroundColor: '#343a40', 
        color: 'white', 
        padding: '60px 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <h2>Ready to Get Started?</h2>
          <p className="mb-4">Join thousands of satisfied customers who trust LoanMaster</p>
          <Link to="/register" className="btn btn-light btn-lg">
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;