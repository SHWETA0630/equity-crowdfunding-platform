import { useState } from "react";
import api from "../services/api";

function CreateCampaign() {

  /*
  Form state

  User enters:
  - title
  - description
  - fundingGoal
  - totalShares
  - dates

  pricePerShare will be automatically calculated
  so we do not store it in state anymore.
  */

  const [form, setForm] = useState({
    title: "",
    description: "",
    fundingGoal: "",
    totalShares: "",
    startDate: "",
    endDate: ""
  });

  /*
  Automatically calculate price per share

  Formula:
  PricePerShare = FundingGoal / TotalShares

  This updates automatically whenever user changes
  fundingGoal or totalShares
  */

  const pricePerShare =
    form.fundingGoal && form.totalShares
      ? Number(form.fundingGoal) / Number(form.totalShares)
      : 0;

  const handleSubmit = async (e: any) => {

    e.preventDefault();

    try {

      const token = localStorage.getItem("token");

      /*
      Send campaign data to backend

      pricePerShare is calculated automatically
      and sent to backend
      */

      await api.post(
        "/Campaign",
        {
          title: form.title,
          description: form.description,
          fundingGoal: Number(form.fundingGoal),
          totalShares: Number(form.totalShares),
          pricePerShare: pricePerShare,
          startDate: form.startDate,
          endDate: form.endDate
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Campaign created successfully!");

      /*
      Reset form after successful creation
      */

      setForm({
        title: "",
        description: "",
        fundingGoal: "",
        totalShares: "",
        startDate: "",
        endDate: ""
      });

    } catch (error) {

      console.error("Campaign creation failed", error);

      alert("Failed to create campaign");

    }

  };

  return (

    <div className="container mt-4">

      <h2 className="text-center mb-4">
        Create Campaign
      </h2>

      <div className="row justify-content-center">

        <div className="col-md-6">

          <form className="card p-4 shadow" onSubmit={handleSubmit}>

            {/* Campaign Title */}

            <input
              className="form-control mb-3"
              placeholder="Campaign Title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            {/* Campaign Description */}

            <textarea
              className="form-control mb-3"
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
            />

            {/* Funding Goal */}

            <input
              className="form-control mb-3"
              type="number"
              placeholder="Funding Goal (₹)"
              value={form.fundingGoal}
              onChange={(e) =>
                setForm({ ...form, fundingGoal: e.target.value })
              }
              required
            />

            {/* Total Shares */}

            <input
              className="form-control mb-3"
              type="number"
              placeholder="Total Shares"
              value={form.totalShares}
              onChange={(e) =>
                setForm({ ...form, totalShares: e.target.value })
              }
              required
            />

            {/* 
            Price Per Share

            This field is auto-calculated
            and cannot be edited by user
            */}

            <input
              className="form-control mb-3"
              type="number"
              placeholder="Price Per Share (Auto Calculated)"
              value={pricePerShare}
              readOnly
            />

            {/* Start Date */}

            <label className="form-label">
              Start Date
            </label>

            <input
              className="form-control mb-3"
              type="date"
              value={form.startDate}
              onChange={(e) =>
                setForm({ ...form, startDate: e.target.value })
              }
              required
            />

            {/* End Date */}

            <label className="form-label">
              End Date
            </label>

            <input
              className="form-control mb-3"
              type="date"
              value={form.endDate}
              onChange={(e) =>
                setForm({ ...form, endDate: e.target.value })
              }
              required
            />

            {/* Submit Button */}

            <button className="btn btn-primary w-100">
              Create Campaign
            </button>

          </form>

        </div>

      </div>

    </div>

  );

}

export default CreateCampaign;