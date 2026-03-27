import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal } from "bootstrap";
import api from "../services/api";

/*
Campaign Interface

Represents campaign data coming from backend API.
Added PricePerShare so investors can see
how much one share costs.
*/

interface Campaign {
  CampaignId: number;
  Title: string;
  FundingGoal: number;
  AmountRaised: number;
  Description: string;
  PricePerShare: number; // Price of one share
}

function Campaigns() {

  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  const [amount, setAmount] = useState<number | "">("");

  /*
  Fetch active campaigns from backend
  */

  useEffect(() => {

    const fetchCampaigns = async () => {

      try {

        const response = await api.get("/Campaign/active");

        setCampaigns(response.data);

      } catch (error) {

        console.error("Error fetching campaigns", error);

      }

    };

    fetchCampaigns();

  }, []);



  /*
  Razorpay Payment Integration
  */

  const startPayment = async () => {

    const token = localStorage.getItem("token");

    if (!token) {

      navigate("/login");
      return;

    }

    if (amount === "" || amount <= 0) {

      alert("Enter valid amount");
      return;

    }

    const options = {

      key: "rzp_test_SQcTPXxYOU3VfP",

      amount: Number(amount) * 100,

      currency: "INR",

      name: "EquityCrowd",

      description: selectedCampaign?.Title,

      handler: async function (response: any) {

        try {

          await api.post(
            "/Investment",
            {
              CampaignId: selectedCampaign?.CampaignId,
              Amount: Number(amount),

              RazorpayPaymentId: response.razorpay_payment_id,
              RazorpayOrderId: response.razorpay_order_id,
              RazorpaySignature: response.razorpay_signature
            },
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          alert("Investment successful!");

          window.location.reload();

        } catch (error: any) {

          console.error("Backend error:", error?.response?.data);

          alert(error?.response?.data?.message || "Investment failed");

        }

      },

      theme: {
        color: "#3399cc"
      }

    };

    const rzp = new (window as any).Razorpay(options);

    rzp.open();

  };



  return (

    <div className="container mt-4">

      <h2 className="text-center mb-4">
        Active Campaigns
      </h2>

      <div className="row">

        {campaigns.map((campaign) => (

          <div className="col-md-4 mb-4 d-flex" key={campaign.CampaignId}>

            {/* Campaign Card */}

            <div className="card shadow-sm h-100">

              {/* Campaign Image */}

              <img
                src={`https://picsum.photos/400/250?random=${campaign.CampaignId}`}
                className="card-img-top"
                alt="Campaign"
                style={{ height: "200px", objectFit: "cover" }}
              />

              <div className="card-body d-flex flex-column">

                {/* Campaign Title */}

                <h5 className="card-title">
                  {campaign.Title}
                </h5>

                {/* Funding Goal */}

                <p>
                  <strong>Goal:</strong> ₹{campaign.FundingGoal}
                </p>

                {/* Price Per Share (NEW) */}

                <p>
                  <strong>Price Per Share:</strong> ₹{campaign.PricePerShare}
                </p>

                {/* Amount Raised */}

                <p>
                  <strong>Raised:</strong> ₹{campaign.AmountRaised}
                </p>

                {/* Funding Progress Bar */}

                <div className="progress mb-3">

                  <div
                    className="progress-bar bg-success"
                    style={{
                      width: `${(campaign.AmountRaised / campaign.FundingGoal) * 100}%`
                    }}
                  />

                </div>

                {/* Campaign Description */}

                <p className="text-muted">
                  {campaign.Description}
                </p>

                {/* Invest Button */}

                <button
                  className="btn btn-success w-100 mt-auto"
                  onClick={() => {

                    const token = localStorage.getItem("token");

                    if (!token) {

                      navigate("/login");
                      return;

                    }

                    setSelectedCampaign(campaign);

                    setAmount("");

                    const modalElement = document.getElementById("investModal");

                    if (modalElement) {

                      const modal = new Modal(modalElement);

                      modal.show();

                    }

                  }}
                >
                  Invest Now
                </button>

              </div>

            </div>

          </div>

        ))}

      </div>



      {/* Investment Modal */}

      <div className="modal fade" id="investModal">

        <div className="modal-dialog">

          <div className="modal-content">

            <div className="modal-header">

              <h5 className="modal-title">

                Invest in {selectedCampaign?.Title}

              </h5>

              <button
                className="btn-close"
                data-bs-dismiss="modal"
              />

            </div>


            <div className="modal-body">

              {/* Show share price to guide investor */}

              <p>
                <strong>Price Per Share:</strong> ₹{selectedCampaign?.PricePerShare}
              </p>

              <label className="form-label">
                Investment Amount
              </label>

              <input
                type="number"
                className="form-control"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value === "" ? "" : Number(e.target.value))
                }
              />

              <small className="text-muted">
                Minimum investment should be equal to at least one share price.
              </small>

            </div>


            <div className="modal-footer">

              <button
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Cancel
              </button>

              <button
                className="btn btn-success"
                onClick={startPayment}
              >
                Pay with Razorpay
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Campaigns;