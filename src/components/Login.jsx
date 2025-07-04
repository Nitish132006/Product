import React, { useState, useEffect } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';



const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
const [editData, setEditData] = useState({
  name: '',
  age: '',
  dob: '',
  address: ''
});
  
const navigate = useNavigate();


    useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const res = await fetch("http://localhost:5000/api/users/profile", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          const userData = await res.json();
          if (res.ok) {
            setLoggedInUser(userData);
          } else {
            localStorage.removeItem("token");
          }
        } catch (err) {
          console.error("Token check failed:", err.message);
          localStorage.removeItem("token");
        }
      }
    };

    checkToken();
  }, []);


  useEffect(() => {
  if (loggedInUser) {
    setEditData({
      name: loggedInUser.name || '',
      age: loggedInUser.age || '',
      dob: loggedInUser.dob || '',
      address: loggedInUser.address || ''
    });
  }
}, [loggedInUser]);

const handleSubmit = (data) => {
  localStorage.setItem("submittedData", JSON.stringify(data));
  navigate("/details");
};


  const handleEditChange = (e) => {
  setEditData(prev => ({
    ...prev,
    [e.target.name]: e.target.value
  }));
};

const handleEditToggle = () => {
  setIsEditing(true);
};

const handleSave = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`http://localhost:5000/api/users/update/${loggedInUser._id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(editData)
    });

    const updatedUser = await res.json();

    if (!res.ok) {
      toast.error(updatedUser.message || "Update failed");
      return;
    }

    setLoggedInUser(updatedUser);
    setIsEditing(false);
    toast.success("Profile updated successfully!");
  } catch (err) {
    toast.error("Server error: " + err.message);
  }
};

  const handleDelete = async () => {
  if (!window.confirm("Are you sure you want to delete your account?")) return;

  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`http://localhost:5000/api/users/delete/${loggedInUser._id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const result = await res.json();

    if (!res.ok) {
      toast.error(result.message || "Delete failed");
      return;
    }

    localStorage.removeItem("token");
    setLoggedInUser(null);
    toast.success("Account deleted successfully");
  } catch (err) {
    toast.error("Server error: " + err.message);
  }
};

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };


  const handleLogout = () => {
  localStorage.removeItem("token");
  setLoggedInUser(null);   
  window.location.reload(); 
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

      const userRes = await fetch(`http://localhost:5000/api/users/getuser/${userId}`, {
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
<div className="border p-4 rounded shadow w-100" style={{ maxWidth: '500px' }}>
  <h2 className="mb-4 text-center">User Profile</h2>

  <div className="mb-3">
    <label>Name</label>
    <input
      type="text"
      name="name"
      className="form-control"
      value={editData.name}
      onChange={handleEditChange}
      readOnly={!isEditing}
    />
  </div>

  <div className="mb-3">
    <label>Age</label>
    <input
      type="number"
      name="age"
      className="form-control"
      value={editData.age}
      onChange={handleEditChange}
      readOnly={!isEditing}
    />
  </div>

  <div className="mb-3">
    <label>Date of Birth</label>
    <input
      type="date"
      name="dob"
      className="form-control"
      value={editData.dob}
      onChange={handleEditChange}
      readOnly={!isEditing}
    />
  </div>

  <div className="mb-3">
    <label>Address</label>
    <input
      type="text"
      name="address"
      className="form-control"
      value={editData.address}
      onChange={handleEditChange}
      readOnly={!isEditing}
    />
  </div>

  <div className="d-flex justify-content-between">
    {!isEditing ? (
      <button className="btn btn-warning" onClick={handleEditToggle}>Edit</button>
    ) : (
      <button className="btn btn-success" onClick={handleSave}>Save</button>
    )}
    <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
    <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
    {!isEditing && (
  <button className="btn btn-primary" onClick={() => handleSubmit(editData)}>Submit</button>
)}

  </div>
</div>

      )}
    </div>
  );
};

export default Login;