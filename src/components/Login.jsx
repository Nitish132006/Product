import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';


const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loggedInUser, setLoggedInUser] = useState(null);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.includes('@')) newErrors.email = "Enter a valid email";
    if (!formData.password || formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    return newErrors;
  };

  const handleLogin = async (e) => {
  e.preventDefault();
  const newErrors = validate();
  if (Object.keys(newErrors).length === 0) {
    try {
      const res = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const loginData = await res.json();

      if (!res.ok) {
        toast.error(loginData.message || "Login failed!");
        return;
      }

      const token = loginData.token;
      const userId = loginData._id;

      localStorage.setItem("token", token);

      const userRes = await fetch(`http://localhost:5000/api/users/login/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const userData = await userRes.json();

      if (!userRes.ok) {
        toast.error("Failed to fetch user details");
        return;
      }

      setLoggedInUser(userData);
      toast.success("Login successful!");

    } catch (err) {
      toast.error("Server error: " + err.message);
    }
  } else {
    setErrors(newErrors);
  }
};



  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      {!loggedInUser ? (
        <form className="border p-4 rounded w-100 shadow" style={{ maxWidth: '400px' }} onSubmit={handleLogin}>
          <h2 className="mb-4 text-center">Login</h2>

          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              name="email"

              
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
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
              placeholder="Password"
            />
            <div className="invalid-feedback">{errors.password}</div>
          </div>

          <button type="submit" className="btn btn-primary w-100">Login</button>

          <div className="text-center mt-3">
            <span>Don't have an account? </span>
            <Link to="/signup">Sign Up</Link>
          </div>
        </form>
      ) : (
        <div className="text-center">
          <h2 className="mb-3">Welcome, {loggedInUser.fullName}!</h2>
          <p><strong>Email:</strong> {loggedInUser.email}</p>
          <p><strong>Date of Birth:</strong> {loggedInUser.dob}</p>
        </div>
      )}
    </div>
  );
};

export default Login;
