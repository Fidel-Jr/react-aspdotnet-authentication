import { useState } from "react";
import { register } from "../api/auth-api"; // your Axios helper
import { useNavigate } from "react-router-dom";

function RegisterPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(""); // ✅ for server errors
  const navigate = useNavigate();

  /* Handle input change */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "", // clear field error
    }));

    setApiError(""); // clear API error on typing
  };

  /* Validation logic */
  const validate = () => {
    const newErrors = {};

    if (!form.username.trim()) {
      newErrors.username = "Username is required";
    } else if (form.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (!form.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* Submit handler */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const response = await register(form); // call API helper

      console.log("Registration successful:", response.data);
      alert("Registration successful!");

      // Optionally redirect to login or dashboard
      navigate("/dashboard");
    } catch (error) {
      if (error.response) {
        setApiError(
          error.response.data.message ||
          error.response.data.errors?.join(", ") ||
          "Registration failed"
        );
      } else {
        setApiError("Network error. Please try again.");
      }
    }
  };

  return (
    <div className="register-container">
      <div className="container">
        <h2>Create Account</h2>

        {/* Display API error above the form */}
        {apiError && (
          <div className="api-error" style={{ color: "red", marginBottom: "1rem" }}>
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className={`input-group ${errors.username ? "has-error" : ""}`}>
            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Enter your name"
              value={form.username}
              onChange={handleChange}
            />
            {errors.username && <small className="error">{errors.username}</small>}
          </div>

          <div className={`input-group ${errors.email ? "has-error" : ""}`}>
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && <small className="error">{errors.email}</small>}
          </div>

          <div className={`input-group ${errors.password ? "has-error" : ""}`}>
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create a password"
              value={form.password}
              onChange={handleChange}
            />
            {errors.password && <small className="error">{errors.password}</small>}
          </div>

          <div className={`input-group ${errors.confirmPassword ? "has-error" : ""}`}>
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
            />
            {errors.confirmPassword && <small className="error">{errors.confirmPassword}</small>}
          </div>

          <button type="submit">Sign Up</button>
        </form>

        <div className="switch">
          Already have an account? <a href="/login">Login</a>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
