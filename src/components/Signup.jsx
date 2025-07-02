import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.dob) newErrors.dob = "DOB is required";
    if (!formData.email.includes('@')) newErrors.email = "Valid email required";
    if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    return newErrors;
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  const newErrors = validate();
  if (Object.keys(newErrors).length === 0) {
    try {
      const response = await fetch("http://localhost:5000/api/users/signupuser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          dob: formData.dob,
          password: formData.password
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert("Signup failed: " + (errorData.message || "Unknown error"));
        return;
      }

      const data = await response.json();
      alert("Signup successful!");
      navigate("/");

    } catch (err) {
      alert("Error connecting to server: " + err.message);
    }
    } else {
      setErrors(newErrors);
    }
   };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <form className="border p-4 rounded w-100 shadow" style={{ maxWidth: '500px' }} onSubmit={handleSubmit}>
        <h2 className="mb-4 text-center">Sign Up</h2>

        <div className="mb-3">
          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
            value={formData.fullName}
            onChange={handleChange}
          />
          <div className="invalid-feedback">{errors.fullName}</div>
        </div>

        <div className="mb-3">
          <label>Date of Birth</label>
          <input
            type="date"
            name="dob"
            className={`form-control ${errors.dob ? 'is-invalid' : ''}`}
            value={formData.dob}
            onChange={handleChange}
          />
          <div className="invalid-feedback">{errors.dob}</div>
        </div>

        <div className="mb-3">
          <label>Email</label>
          <input
            type="email"
            name="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            value={formData.email}
            onChange={handleChange}
          />
          <div className="invalid-feedback">{errors.email}</div>
        </div>

        <div className="mb-3">
          <label>Password</label>
          <input
            type="password"
            name="password"
            className={`form-control ${errors.password ? 'is-invalid' : ''}`}
            value={formData.password}
            onChange={handleChange}
          />
          <div className="invalid-feedback">{errors.password}</div>
        </div>

        <div className="mb-3">
          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
            value={formData.confirmPassword}
            onChange={handleChange}
          />
          <div className="invalid-feedback">{errors.confirmPassword}</div>
        </div>

        <button className="btn btn-success w-100" type="submit">Sign Up</button>

        <div className="text-center mt-3">
          <span>Already have an account? </span>
          <Link to="/">Login</Link>
        </div>
      </form>
    </div>
  );
};

export default Signup;
