import { useState, useEffect } from "react";
import "../styles/auth.css";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../store/authSlice";

/*
Login Component

Allows users to login using email and password.
After successful login:
- token is saved in localStorage
- user name is saved in localStorage
- user role is saved in localStorage
- Redux store is updated with user info
- user is redirected based on role
*/

function Login() {

  // React Router navigation hook
  const navigate = useNavigate();

  /*
  Redux dispatch

  Dispatch allows us to send actions
  to the Redux store.
  */
  const dispatch = useDispatch();

  // State for form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Message shown if login fails
  const [message, setMessage] = useState("");

  /*
  Reset login form when page loads

  This ensures that after logout
  the email and password fields
  do not keep old values.
  */

  useEffect(() => {
    setEmail("");
    setPassword("");
  }, []);

  /*
  Handle Login

  This function runs when the login form is submitted.
  */

  const handleLogin = async (e: React.FormEvent) => {

    // Prevent page reload
    e.preventDefault();

    try {

      /*
      Call login API
      */

      const response = await loginUser({
        email: email,
        password: password,
      });

      console.log(response);

      /*
      If login successful the backend returns a token
      */

      if (response.token) {

        /*
        Save authentication token in localStorage
        This allows the user to stay logged in
        */

        localStorage.setItem("token", response.token);

        /*
        Save user's name in localStorage
        This will be used in the navbar
        */

        localStorage.setItem("name", response.user.fullName);

        /*
        Save user's role in localStorage
        This allows role-based navigation
        (Investor / Fundraiser / Admin)
        */

        localStorage.setItem("role", response.user.role);

        /*
        Update Redux store

        This allows all components in the app
        to access the logged-in user information.
        */

        dispatch(
          loginSuccess({
            token: response.token,
            name: response.user.fullName,
            role: response.user.role,
          })
        );

        /*
        Get user role
        */

        const role = response.user.role;

        /*
        Redirect user based on their role
        */

        if (role === "ADMIN") {

          navigate("/admin/dashboard");

        } else if (role === "FUNDRAISER") {

          navigate("/fundraiser/dashboard");

        } else {

          navigate("/investor-dashboard");

        }

      } else {

        setMessage("Login failed");

      }

    } catch {

      setMessage("Error connecting to server");

    }

  };

  return (

    /*
    Auth Page Wrapper

    This gives the login page a centered layout
    and soft background gradient.
    */

    <div className="auth-page">

      {/* Login Card */}

<div className="auth-card glass-card fade-in-up">

        {/* Platform Brand */}

        <h4 className="text-center mb-2 fw-bold text-dark">
          EquityCrowd
        </h4>

        <p className="text-center text-muted mb-4">
          Login to your account
        </p>

        {/* Error / Status Message */}

        {message && (
          <div className="alert alert-danger">
            {message}
          </div>
        )}

        {/* Login Form */}

        <form onSubmit={handleLogin} autoComplete="off">

          {/* Email Input */}

          <div className="mb-3">

            <label className="form-label">
              Email Address
            </label>

            <input
              type="email"
              className="form-control auth-input"
              placeholder="Enter your email"
              value={email}
              autoComplete="off"
              onChange={(e) => setEmail(e.target.value)}
              required
            />

          </div>

          {/* Password Input */}

          <div className="mb-3">

            <label className="form-label">
              Password
            </label>

            <input
              type="password"
              className="form-control auth-input"
              placeholder="Enter your password"
              value={password}
              autoComplete="new-password"
              onChange={(e) => setPassword(e.target.value)}
              required
            />

          </div>

          {/* Submit Button */}

          <button
            type="submit"
            className="btn btn-primary auth-btn"
          >
            Login
          </button>

        </form>

        {/* Register Link */}

        <p className="text-center mt-3">

          Don't have an account?{" "}

          <span
            style={{ cursor: "pointer", color: "#0d6efd" }}
            onClick={() => navigate("/register")}
          >
            Register here
          </span>

        </p>

      </div>

    </div>

  );

}

export default Login;