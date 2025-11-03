import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [productData, setProductData] = useState({
    product: '',
    price: '',
    productDetails: '',
    quantity: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetch('http://localhost:5000/api/users/profile', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(res => res.json())
        .then(data => setLoggedInUser(data))
        .catch(() => localStorage.removeItem('token'));
    }
  }, []);

  
  const handleLogout = () => {
    localStorage.removeItem('token');
    setLoggedInUser(null);
    navigate('/');
  };

 
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  
  const validate = () => {
    const newErrors = {};
    if (!formData.email.includes('@')) newErrors.email = 'Enter a valid email';
    if (formData.password.length < 6) newErrors.password = 'Minimum 6 characters';
    return newErrors;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length) return setErrors(newErrors);

    try {
      const res = await fetch('http://localhost:5000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok) return toast.error(data.message || 'Login failed');

      localStorage.setItem('token', data.token);

      const userRes = await fetch(`http://localhost:5000/api/users/getuser/${data._id}`, {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      const userData = await userRes.json();
      setLoggedInUser(userData);
      toast.success('Login successful');
    } catch (err) {
      toast.error('Login error');
    }
  };

  const handleProductChange = (e) => {
    setProductData({ ...productData, [e.target.name]: e.target.value });
  };

  
  const handleSaveAndSubmit = async () => {
    if (
      !productData.product.trim() ||
      !productData.price ||
      !productData.productDetails.trim() ||
      !productData.quantity
    ) {
      toast.error('Please fill all product fields before submitting');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || 'Failed to create product');
        return;
      }

      toast.success('Product created successfully');
      setProductData({ product: '', price: '', productDetails: '', quantity: '' });
      navigate('/details');
    } catch (err) {
      toast.error('Error submitting product');
    }
  };

  return (
    <div>
      {loggedInUser && (
        <button
          onClick={handleLogout}
          className="btn btn-secondary"
          style={{
            position: 'fixed',
            top: '10px',
            right: '10px',
            zIndex: 1000,
          }}
        >
          Logout
        </button>
      )}

      
      {!loggedInUser ? (
        <div
          className="container"
          style={{
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <form
            onSubmit={handleLogin}
            className="border p-4 rounded w-100"
            style={{ maxWidth: '400px' }}
          >
            <h2 className="mb-4 text-center">Login</h2>
            <div className="mb-3">
              <label>Email</label>
              <input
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
            <button className="btn btn-primary w-100">Login</button>
            <p className="mt-3 text-center">
              Don't have an account? <Link to="/signup">Sign Up</Link>
            </p>
          </form>
        </div>
      ) : (
        <div className="container mt-5" style={{ maxWidth: '500px' }}>
          <h2 className="text-center mb-4">Add Product</h2>
          <div className="mb-3">
            <label>Product</label>
            <input
              name="product"
              className="form-control"
              value={productData.product}
              onChange={handleProductChange}
            />
          </div>
          <div className="mb-3">
            <label>Price</label>
            <input
              name="price"
              type="number"
              className="form-control"
              value={productData.price}
              onChange={handleProductChange}
            />
          </div>
          <div className="mb-3">
            <label>Product Details</label>
            <input
              name="productDetails"
              className="form-control"
              value={productData.productDetails}
              onChange={handleProductChange}
            />
          </div>
          <div className="mb-3">
            <label>Quantity</label>
            <input
              name="quantity"
              type="number"
              className="form-control"
              value={productData.quantity}
              onChange={handleProductChange}
            />
          </div>
          <button
            className="btn btn-success w-100"
            onClick={handleSaveAndSubmit}
          >
            Submit
          </button>
            <button type="button" className="btn btn-outline-warning w-100 fw-bold mt-2"
                onClick={() => navigate('/details')}
>               📋 View Details
            </button>
        </div>
      )}
    </div>
  );
};

export default Login;