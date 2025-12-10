import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="d-flex justify-between align-center">
          <div className="footer-info">
            <h3>LoanMaster</h3>
            <p>Your trusted loan management partner</p>
          </div>
          
          <div className="footer-links">
            <a href="/about">About Us</a>
            <a href="/contact">Contact</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
          
          <div className="footer-contact">
            <p>Email: support@loanmaster.com</p>
            <p>Phone: (123) 456-7890</p>
          </div>
        </div>
        
        <div className="footer-bottom text-center mt-3">
          <p>&copy; {currentYear} LoanMaster. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;