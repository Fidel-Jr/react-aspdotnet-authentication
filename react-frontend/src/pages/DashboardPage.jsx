import { useEffect, useState } from "react";
import { profile } from "../api/user-api"; // your API helper
import { useNavigate } from "react-router-dom";

function DashboardPage() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login"); // extra safety
      return;
    }

    // Fetch profile data
    profile({ token })
      .then((res) => setUser(res.data))
      .catch((err) => {
        console.error(err);
        localStorage.removeItem("token"); // invalid token
        navigate("/login");
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar navbar-light bg-light">
        <div className="container p-2">
          <a className="navbar-brand">Dashboard</a>
          <a className="d-flex text-decoration-none text-reset" href="#" onClick={handleLogout}>
            Logout
          </a>
        </div>
      </nav>

      <div className="container mt-5">
        <h1>Welcome to the Dashboard!</h1>
        {user ? (
          <p>Hello, {user.username || user.email}! This is a protected area.</p>
        ) : (
          <p>Loading profile...</p>
        )}
      </div>
    </>
  );
}

export default DashboardPage;
