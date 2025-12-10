import React, { useState } from 'react';
import { toast } from 'react-toastify';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      toast.success('Thank you for your message! We will get back to you soon.');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="container">
      <div className="d-flex" style={{ gap: '40px', flexWrap: 'wrap' }}>
        <div className="card" style={{ flex: '1', minWidth: '300px' }}>
          <h2 className="mb-4">Contact Us</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Subject *</label>
              <input
                type="text"
                name="subject"
                className="form-control"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Message *</label>
              <textarea
                name="message"
                className="form-control"
                value={formData.message}
                onChange={handleChange}
                rows="5"
                required
              />
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>

        <div className="card" style={{ flex: '1', minWidth: '300px' }}>
          <h2 className="mb-4">Get in Touch</h2>
          
          <div className="mb-4">
            <h4>Contact Information</h4>
            <p><strong>Address:</strong> 123 Finance Street, Business City, BC 12345</p>
            <p><strong>Email:</strong> info@loanmaster.com</p>
            <p><strong>Phone:</strong> (123) 456-7890</p>
            <p><strong>Fax:</strong> (123) 456-7891</p>
          </div>

          <div className="mb-4">
            <h4>Business Hours</h4>
            <p><strong>Monday - Friday:</strong> 9:00 AM - 6:00 PM</p>
            <p><strong>Saturday:</strong> 10:00 AM - 4:00 PM</p>
            <p><strong>Sunday:</strong> Closed</p>
          </div>

          <div>
            <h4>Emergency Support</h4>
            <p>For urgent loan-related issues, call our 24/7 support line:</p>
            <p><strong>Emergency Line:</strong> (123) 456-7899</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;