import { useState } from "react";
import { login } from "../api/auth-api";
import { useNavigate } from "react-router-dom";
import '../assets/css/styles.css';

function LoginPage() {
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(""); // ✅ for API error messages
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
      [name]: "", // clear field error on change
    }));

    setApiError(""); // clear API error when typing
  };

  /* Validation logic */
  const validate = () => {
    const newErrors = {};

    if (!form.username) {
      newErrors.username = "Username is required";
    } 


    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* Submit handler */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const response = await login(form);

      console.log("Login successful:", response.data);
      // alert("Login successful!");
      // Save token
      localStorage.setItem("token", response.data.token);

      // Redirect
      navigate("/dashboard"); // ✅ redirect after login
    } catch (error) {
      if (error.response) {
        setApiError(
          error.response.data.message || 
          error.response.data.errors?.join(", ") || 
          "Login failed"
        );
      } else {
        setApiError("Network error. Please try again.");
      }
    }
  };

  return (
    <div className="login-container">
      <div className="container">
        <h2>Login</h2>

        {/* Display API error above the form */}
        {apiError && (
          <div className="alert alert-danger alert-dismissible fade show p-3" role="alert">
            {apiError}
            {/* <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button> */}
          </div>
        )}  

        <form onSubmit={handleSubmit} noValidate>
          <div className={`input-group ${errors.username ? "has-error" : ""}`}>
            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Enter your username"
              value={form.username}
              onChange={handleChange}
            />
            {errors.username && <small className="error">{errors.username}</small>}
          </div>

          <div className={`input-group ${errors.password ? "has-error" : ""}`}>
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
            />
            {errors.password && <small className="error">{errors.password}</small>}
          </div>

          <button type="submit">Login</button>
        </form>

        <div className="switch">
          Don’t have an account? <a href="/register">Sign up</a>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
