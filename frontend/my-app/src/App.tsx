// main component that defines all the routes
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navigation from "./routes/Navigation";
/*
Pages
*/

import Home from "./pages/Home";
import Campaigns from "./pages/Campaigns";

import Login from "./pages/Login";
import Register from "./pages/Register";

import InvestorDashboard from "./pages/InvestorDashboard";
import FundraiserDashboard from "./pages/FundraiserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import CreateCampaign from "./pages/CreateCampaign";
import AdminReports from "./pages/AdminReports"

function App() {

  return (

    <Router>

      {/* ------------------------------------------------------------
         Global Navigation Bar
         This appears on every page
      ------------------------------------------------------------ */}

      <Navigation />

      {/* ------------------------------------------------------------
         Application Routes
      ------------------------------------------------------------ */}

      <Routes>

        {/* Landing Page */}
        <Route path="/" element={<Home />} />

        {/* Campaign Browsing Page (for investors) */}
        <Route path="/campaigns" element={<Campaigns />} />

        {/* ------------------------------------------------------------
           Authentication Routes
        ------------------------------------------------------------ */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* ------------------------------------------------------------
           Dashboard Routes
           Different dashboards based on user roles
        ------------------------------------------------------------ */}

        {/* Investor Dashboard */}
        <Route path="/investor-dashboard" element={<InvestorDashboard />} />

        {/* Fundraiser Dashboard */}
        <Route path="/fundraiser/dashboard" element={<FundraiserDashboard />} />
        <Route path="/create-campaign" element={<CreateCampaign />} />

        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/reports" element={<AdminReports />} />

      </Routes>

    </Router>

  );

}

export default App;