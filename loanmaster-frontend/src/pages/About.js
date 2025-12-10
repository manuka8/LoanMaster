import React from 'react';

const About = () => {
  return (
    <div className="container">
      <div className="card p-4">
        <h1 className="mb-4">About LoanMaster</h1>
        
        <div className="mb-4">
          <h2>Our Mission</h2>
          <p>
            LoanMaster is dedicated to simplifying loan management for both lenders and borrowers. 
            We provide a comprehensive platform that streamlines the entire loan lifecycle, from 
            application to repayment.
          </p>
        </div>

        <div className="mb-4">
          <h2>Our Story</h2>
          <p>
            Founded in 2023, LoanMaster was created to address the complexities and inefficiencies 
            in traditional loan management systems. Our team of financial experts and technology 
            professionals came together to build a solution that makes loan management accessible, 
            transparent, and efficient for everyone.
          </p>
        </div>

        <div className="mb-4">
          <h2>Key Features</h2>
          <ul>
            <li>Digital loan applications with instant status tracking</li>
            <li>Automated approval workflows</li>
            <li>Comprehensive loan portfolio management</li>
            <li>Real-time payment processing and tracking</li>
            <li>Detailed reporting and analytics</li>
            <li>Secure document management</li>
          </ul>
        </div>

        <div className="mb-4">
          <h2>Our Team</h2>
          <p>
            Our team consists of experienced professionals from the banking, finance, and 
            technology sectors who are passionate about transforming the loan industry through 
            innovative solutions.
          </p>
        </div>

        <div className="mb-4">
          <h2>Contact Information</h2>
          <p><strong>Address:</strong> 123 Finance Street, Business City, BC 12345</p>
          <p><strong>Email:</strong> info@loanmaster.com</p>
          <p><strong>Phone:</strong> (123) 456-7890</p>
          <p><strong>Business Hours:</strong> Monday - Friday, 9:00 AM - 6:00 PM</p>
        </div>
      </div>
    </div>
  );
};

export default About;