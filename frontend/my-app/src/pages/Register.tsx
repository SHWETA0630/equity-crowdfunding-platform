import { useState } from "react";
import "../styles/auth.css";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

/*
Register Component

Allows new users to create an account.
User can register as:
- Investor
- Fundraiser
*/

interface RegisterForm {
  fullName: string;
  email: string;
  password: string;
  role: "INVESTOR" | "FUNDRAISER";
}

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState<RegisterForm>({
    fullName: "",
    email: "",
    password: "",
    role: "INVESTOR",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await registerUser(form);
      alert("Registered successfully");
      navigate("/login");
    } catch (error) {
      console.error("Registration failed", error);
      alert("Registration failed");
    }
  };

  return (
    <div className="auth-page">
<div className="auth-card glass-card fade-in-up">
        <h4 className="text-center mb-2 fw-bold">
          EquityCrowd
        </h4>
        <p className="text-center text-muted mb-4">
          Create your account
        </p>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control auth-input"
              placeholder="Enter full name"
              value={form.fullName}
              autoComplete="off"
              required
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control auth-input"
              placeholder="Enter email"
              value={form.email}
              autoComplete="off"
              required
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control auth-input"
              placeholder="Enter password"
              value={form.password}
              autoComplete="new-password"
              required
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Select Role</label>
            <select
              className="form-select auth-input"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as RegisterForm["role"] })}
            >
              <option value="FUNDRAISER">Fundraiser</option>
              <option value="INVESTOR">Investor</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary auth-btn">
            Create Account
          </button>
        </form>
        <p className="text-center mt-3">
          Already have an account?{" "}
          <span
            style={{ cursor: "pointer", color: "#324c75" }}
            onClick={() => navigate("/login")}
          >
            Login here
          </span>
        </p>
      </div>
    </div>
  );
}

export default Register;

