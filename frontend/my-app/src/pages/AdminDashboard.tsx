import { useEffect, useState } from "react";
import api from "../services/api";

interface Campaign {
  CampaignId: number;
  Title: string;
  Description: string;
  FundingGoal: number;
  AmountRaised: number;
  TotalShares: number;
  SharesSold: number;
  Status?: string;
}

interface Stats {
  TotalCampaigns: number;
  TotalInvestors: number;
  TotalInvestments: number;
  TotalRaised: number;
}

function AdminDashboard() {

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [allCampaigns, setAllCampaigns] = useState<Campaign[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const fetchPendingCampaigns = async () => {

    try {

      const token = localStorage.getItem("token");

      const response = await api.get("/admin/campaigns/pending", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setCampaigns(response.data);

    } catch (error) {

      console.error("Error loading pending campaigns", error);

    }

  };

  /*
  Fetch all campaigns in platform
  */

  const fetchAllCampaigns = async () => {

    try {

      const token = localStorage.getItem("token");

      const response = await api.get("/admin/campaigns", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setAllCampaigns(response.data);

    } catch (error) {

      console.error("Error loading all campaigns", error);

    }

  };

  /*
  Fetch platform statistics
  */

  const fetchStats = async () => {

    try {

      const token = localStorage.getItem("token");

      const response = await api.get("/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setStats(response.data);

    } catch (error) {

      console.error("Error loading stats", error);

    }

  };

  useEffect(() => {

    fetchPendingCampaigns();
    fetchAllCampaigns();
    fetchStats();

  }, []);

  const approveCampaign = async (id: number) => {

    try {

      const token = localStorage.getItem("token");

      await api.post(`/admin/campaigns/${id}/approve`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      alert("Campaign approved");

      fetchPendingCampaigns();
      fetchAllCampaigns();

    } catch (error) {

      console.error("Approval failed", error);

    }

  };

  const rejectCampaign = async (id: number) => {

    try {

      const token = localStorage.getItem("token");

      await api.post(`/admin/campaigns/${id}/reject`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      alert("Campaign rejected");

      fetchPendingCampaigns();
      fetchAllCampaigns();

    } catch (error) {

      console.error("Rejection failed", error);

    }

  };

  return (

    <div className="container mt-4">

      <h2 className="text-center mb-4">
        Admin Campaign Approval
      </h2>

      {/* Platform Statistics */}

      {stats && (

        <div className="row text-center mb-4">

          {/* Total Campaigns */}

          <div className="col-md-3">
            <div className="card dashboard-card card-blue shadow-sm p-3">
              <h6>Total Campaigns</h6>
              <h4>{stats.TotalCampaigns}</h4>
            </div>
          </div>

          {/* Total Investors */}

          <div className="col-md-3">
            <div className="card dashboard-card card-green shadow-sm p-3">
              <h6>Total Investors</h6>
              <h4>{stats.TotalInvestors}</h4>
            </div>
          </div>

          {/* Total Investments */}

          <div className="col-md-3">
            <div className="card dashboard-card card-yellow shadow-sm p-3">
              <h6>Total Investments</h6>
              <h4>{stats.TotalInvestments}</h4>
            </div>
          </div>

          {/* Total Raised */}

          <div className="col-md-3">
            <div className="card dashboard-card card-purple shadow-sm p-3">
              <h6>Total Raised</h6>
              <h4>₹{stats.TotalRaised}</h4>
            </div>
          </div>

        </div>

      )}

      {/* Pending Campaigns */}

      <h4 className="mb-3">Pending Campaigns</h4>

      {campaigns.length === 0 ? (

        <p className="text-center">
          No pending campaigns
        </p>

      ) : (

        <div className="row">

          {campaigns.map((campaign) => (

            <div className="col-md-4 mb-4" key={campaign.CampaignId}>

              {/* Pending campaign card */}

              <div className="card dashboard-card card-green shadow-sm">

                <div className="card-body">

                  <h5>{campaign.Title}</h5>

                  <p>
                    <strong>Goal:</strong> ₹{campaign.FundingGoal}
                  </p>

                  <p>
                    <strong>Raised:</strong> ₹{campaign.AmountRaised}
                  </p>

                  <p>
                    <strong>Shares:</strong> {campaign.SharesSold} / {campaign.TotalShares}
                  </p>

                  <div className="d-flex justify-content-between mt-3">

                    <button
                      className="btn btn-success"
                      onClick={() => approveCampaign(campaign.CampaignId)}
                    >
                      Approve
                    </button>

                    <button
                      className="btn btn-danger"
                      onClick={() => rejectCampaign(campaign.CampaignId)}
                    >
                      Reject
                    </button>

                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* All Campaigns Overview */}

      <h4 className="mt-5 mb-3">All Campaigns</h4>

      <div className="row">

        {allCampaigns.map((campaign) => (

          <div className="col-md-4 mb-4" key={campaign.CampaignId}>

            {/* Campaign overview card */}

            <div className="card dashboard-card card-blue shadow-sm">

              <div className="card-body">

                <h5>{campaign.Title}</h5>

                <p>
                  <strong>Status:</strong> {campaign.Status}
                </p>

                <p>
                  <strong>Goal:</strong> ₹{campaign.FundingGoal}
                </p>

                <p>
                  <strong>Raised:</strong> ₹{campaign.AmountRaised}
                </p>

                <div className="progress">

                  <div
                    className="progress-bar bg-success"
                    style={{
                      width: `${(campaign.AmountRaised / campaign.FundingGoal) * 100}%`
                    }}
                  />

                </div>

                <p className="mt-2">
                  Shares Sold: {campaign.SharesSold} / {campaign.TotalShares}
                </p>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}

export default AdminDashboard;