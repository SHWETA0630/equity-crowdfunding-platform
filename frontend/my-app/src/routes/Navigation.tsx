import { Link, useNavigate } from "react-router-dom";

/*
Navigation Component

This component displays the top navbar
that appears on every page.
*/

function Navigation() {
  const navigate = useNavigate();

  /*
  Logout Function

  Removes token, name and role from localStorage
  and redirects user to login page.
  */

  const logout = () => {
    // Remove authentication token
    localStorage.removeItem("token");

    // Remove stored user name
    localStorage.removeItem("name");

    // Remove stored user role
    localStorage.removeItem("role");

    // Redirect user to login page
    navigate("/login");
  };

  /*
  Check authentication status
  */

  const token = localStorage.getItem("token");

  /*
  Get user's name from localStorage

  This was saved during login.
  If name doesn't exist we show "User".
  */

  const name = localStorage.getItem("name") || "User";

  /*
  Get user role

  Used to show different dashboard
  links depending on user type.
  */

  const role = localStorage.getItem("role");

  return (
<nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-lg sticky-top">
      <div className="container">
        {/* ------------------------------------------------ */}
        {/* Website Logo / Brand Name */}
        {/* ------------------------------------------------ */}

        <Link className="navbar-brand fw-bold fs-4" to="/">
          EquityCrowd
        </Link>

        {/* ------------------------------------------------ */}
        {/* Mobile Navbar Toggle Button */}
        {/* ------------------------------------------------ */}

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* ------------------------------------------------ */}
        {/* Navbar Links */}
        {/* ------------------------------------------------ */}

        <div className="collapse navbar-collapse" id="navbarNav">
          {/* Navigation items aligned to the right */}

          <ul className="navbar-nav ms-auto align-items-center">
            {/* ------------------------------------------------ */}
            {/* Home Page Shown only when user is NOT logged in */}
            {/* ------------------------------------------------ */}

            {!token && (
              <li className="nav-item">
                <Link className="nav-link" to="/">
                  Home
                </Link>
              </li>
            )}

            {/* ------------------------------- */}
            {/* Campaign Page
            Visible only to Investors
            or non logged-in users */}
            {/* ------------------------------- */}

            {(!token || role === "INVESTOR") && (
              <li className="nav-item">
                <Link className="nav-link" to="/campaigns">
                  Campaigns
                </Link>
              </li>
            )}

            {/* ------------------------------- */}
            {/* If NOT logged in show
            Login and Register */}
            {/* ------------------------------- */}

            {!token && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}

            {/* ------------------------------- */}
            {/* If logged in show dashboard
            depending on user role */}
            {/* ------------------------------- */}

            {token && (
              <>
                {/* Investor Dashboard */}

                {role === "INVESTOR" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/investor-dashboard">
                      Dashboard
                    </Link>
                  </li>
                )}

                {/* Fundraiser Dashboard */}

                {role === "FUNDRAISER" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/fundraiser/dashboard">
                      My Campaigns
                    </Link>
                  </li>
                )}

                {/* Admin Dashboard */}

                {role === "ADMIN" && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link" to="/admin/dashboard">
                        Admin Panel
                      </Link>
                    </li>

                    {/* Reports Page for Admin */}

                    <li className="nav-item">
                      <Link className="nav-link" to="/admin/reports">
                        Reports
                      </Link>
                    </li>
                  </>
                )}

                {/* ------------------------------------------------ */}
                {/* User Info Section
                Displays logged-in user's name
                Not clickable (just informational)
                ------------------------------------------------ */}

                <li className="nav-item d-flex align-items-center ms-3">
                  <span className="text-white fw-semibold">
                    Welcome, {name}
                  </span>
                </li>

                {/* ------------------------------------------------ */}
                {/* Logout Button */}
                {/* ------------------------------------------------ */}

                <li className="nav-item ms-3">
                  <button className="btn btn-light btn-sm" onClick={logout}>
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
