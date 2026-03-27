import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";

interface CampaignDashboard {
  CampaignId: number;
  Title: string;
  FundingGoal: number;
  AmountRaised: number;
  TotalShares: number;
  SharesSold: number;
  Status: string;
  InvestorName?: string;
  Amount?: number;
}

function FundraiserDashboard() {
  const [campaigns, setCampaigns] = useState<CampaignDashboard[]>([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await api.get("/Campaign/my-dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCampaigns(response.data);
      } catch (error) {
        console.error("Error loading dashboard", error);
      }
    };

    fetchDashboard();
  }, []);

  /*
  ------------------------------------------------------------
  Submit Campaign Function
  ------------------------------------------------------------
  This will change campaign status from:
  DRAFT → PENDING

  Then admin will see it in Admin Dashboard
  and can approve or reject it.
  */

  const submitCampaign = async (campaignId: number) => {
    try {
      const token = localStorage.getItem("token");

      await api.post(
        `/Campaign/${campaignId}/submit`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Campaign submitted for admin approval");

      // Reload dashboard
      window.location.reload();
    } catch (error) {
      console.error("Submit failed", error);

      alert("Failed to submit campaign");
    }
  };

  /*
  Group campaigns so that
  one campaign card shows
  investors with their total investment
  instead of repeating transactions
  */

  const groupedCampaigns: any = {};

  campaigns.forEach((item) => {
    if (!groupedCampaigns[item.CampaignId]) {
      groupedCampaigns[item.CampaignId] = {
        CampaignId: item.CampaignId,
        Title: item.Title,
        FundingGoal: item.FundingGoal,
        AmountRaised: item.AmountRaised,
        TotalShares: item.TotalShares,
        SharesSold: item.SharesSold,
        Status: item.Status,
        investors: {},
      };
    }

    if (item.InvestorName) {
      if (!groupedCampaigns[item.CampaignId].investors[item.InvestorName]) {
        groupedCampaigns[item.CampaignId].investors[item.InvestorName] = 0;
      }

      groupedCampaigns[item.CampaignId].investors[item.InvestorName] +=
        item.Amount;
    }
  });

  /*
  Convert investors object → array
  so React can render it with .map()
  */

  const campaignList = Object.values(groupedCampaigns).map((campaign: any) => ({
    ...campaign,

    investors: Object.entries(campaign.investors).map(([name, amount]) => ({
      name,
      amount,
    })),
  }));

  return (
    <div className="container mt-4">
      {/* Create Campaign Button */}

      <div className="d-flex justify-content-end mb-3">
        <Link to="/create-campaign" className="btn btn-primary">
          Create Campaign
        </Link>
      </div>

      <h2 className="text-center mb-4">My Campaign Dashboard</h2>

      {campaignList.length === 0 ? (
        <p className="text-center">No campaigns found</p>
      ) : (
        <div className="row">
          {campaignList.map((campaign: any, index: number) => (
            <div className="col-md-4 mb-4" key={index}>
              
              {/* ------------------------------------------------ */}
              {/* Dashboard Card Style Applied */}
              {/* Using global dashboard.css styles */}
              {/* ------------------------------------------------ */}

              <div className="card dashboard-card card-green shadow-sm">
                <div className="card-body">
                  <h5>{campaign.Title}</h5>

                  {/* ------------------------------------------------ */}
                  {/* Campaign Status Badge */}
                  {/* Shows current state of campaign */}
                  {/* DRAFT | PENDING | ACTIVE | COMPLETED */}
                  {/* ------------------------------------------------ */}

                  <p>
                    <strong>Status:</strong>{" "}
                    <span
                      className={
                        campaign.Status === "ACTIVE"
                          ? "badge bg-success"
                          : campaign.Status === "PENDING"
                          ? "badge bg-warning text-dark"
                          : campaign.Status === "COMPLETED"
                          ? "badge bg-secondary"
                          : "badge bg-dark"
                      }
                    >
                      {campaign.Status}
                    </span>
                  </p>

                  <p>
                    <strong>Goal:</strong> ₹{campaign.FundingGoal}
                  </p>

                  <p>
                    <strong>Raised:</strong> ₹{campaign.AmountRaised}
                  </p>

                  <p>
                    <strong>Shares Sold:</strong> {campaign.SharesSold}
                  </p>

                  {/* Funding Progress Bar */}

                  <div className="progress mb-3">
                    <div
                      className="progress-bar bg-success"
                      style={{
                        width: `${(campaign.AmountRaised / campaign.FundingGoal) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Investors Section */}

                  <h6>Investors ({campaign.investors.length})</h6>

                  {campaign.investors.length === 0 ? (
                    <p className="text-muted">No investments yet</p>
                  ) : (
                    campaign.investors.map((inv: any, i: number) => (
                      <p key={i} className="text-success">
                        {inv.name} invested ₹{inv.amount}
                      </p>
                    ))
                  )}

                  {/* ------------------------------------------------ */}
                  {/* Submit Campaign Button */}
                  {/* Sends campaign for admin approval */}
                  {/* ------------------------------------------------ */}

                  {campaign.Status === "DRAFT" && (
                    <button
                      className="btn btn-warning w-100 mt-3"
                      onClick={() => submitCampaign(campaign.CampaignId)}
                    >
                      Submit for Admin Approval
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FundraiserDashboard;