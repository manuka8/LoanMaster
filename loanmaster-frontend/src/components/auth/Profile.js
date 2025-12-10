import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        address: user.address || {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: ''
        }
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await updateProfile(formData);
    
    if (result.success) {
      setEditMode(false);
    }
    
    setLoading(false);
  };

  if (!user) return null;

  return (
    <div className="container">
      <div className="form-container">
        <div className="d-flex justify-between align-center mb-4">
          <h2 className="form-title">My Profile</h2>
          <button 
            onClick={() => setEditMode(!editMode)} 
            className="btn btn-secondary"
          >
            {editMode ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="d-flex" style={{ gap: '15px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                className="form-control"
                value={formData.firstName}
                onChange={handleChange}
                readOnly={!editMode}
                required
              />
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <label>Last Name</label>
              <input
                type="text"
                name="lastName"
                className="form-control"
                value={formData.lastName}
                onChange={handleChange}
                readOnly={!editMode}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              readOnly={!editMode}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              value={formData.phone}
              onChange={handleChange}
              readOnly={!editMode}
              required
            />
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            <input
              type="date"
              name="dateOfBirth"
              className="form-control"
              value={formData.dateOfBirth}
              onChange={handleChange}
              readOnly={!editMode}
              required
            />
          </div>

          <div className="form-group">
            <label>Street Address</label>
            <input
              type="text"
              name="address.street"
              className="form-control"
              value={formData.address?.street}
              onChange={handleChange}
              readOnly={!editMode}
              required
            />
          </div>

          <div className="d-flex" style={{ gap: '15px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>City</label>
              <input
                type="text"
                name="address.city"
                className="form-control"
                value={formData.address?.city}
                onChange={handleChange}
                readOnly={!editMode}
                required
              />
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <label>State</label>
              <input
                type="text"
                name="address.state"
                className="form-control"
                value={formData.address?.state}
                onChange={handleChange}
                readOnly={!editMode}
                required
              />
            </div>
          </div>

          {editMode && (
            <>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  className="form-control"
                  placeholder="Enter current password to save changes"
                />
              </div>

              <div className="form-group">
                <label>New Password (optional)</label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="Leave blank to keep current password"
                />
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </>
          )}
        </form>

        <div className="mt-4">
          <h3>Account Information</h3>
          <div className="card">
            <p><strong>Account Type:</strong> {user.role === 'admin' ? 'Administrator' : 'Customer'}</p>
            <p><strong>Member Since:</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
            <p><strong>Last Login:</strong> {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;