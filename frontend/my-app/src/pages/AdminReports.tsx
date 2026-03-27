import { useEffect, useState } from "react";
import api from "../services/api";

/*
Interface for Payment Report
Represents each payment transaction
*/
interface PaymentReport {
  InvestorName: string;
  CampaignTitle: string;
  Amount: number;
  PaymentStatus: string;
  PaymentDate: string;
}

/*
Interface for Share Allocation Report
Represents ownership of shares by investors
*/
interface ShareReport {
  InvestorName: string;
  CampaignTitle: string;
  SharesAllocated: number;
  Amount: number;
}

function AdminReports() {

  /*
  State for storing reports
  */
  const [payments, setPayments] = useState<PaymentReport[]>([]);
  const [shares, setShares] = useState<ShareReport[]>([]);

  /*
  Fetch reports when component loads
  */
  useEffect(() => {

    const fetchReports = async () => {

      try {

        const token = localStorage.getItem("token");

        /* Fetch Payment Reports */

        const paymentResponse = await api.get("/reports/payments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPayments(paymentResponse.data);

        /* Fetch Share Allocation Reports */

        const shareResponse = await api.get("/reports/shares", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setShares(shareResponse.data);

      } catch (error) {

        console.error("Error loading reports", error);

      }

    };

    fetchReports();

  }, []);

  return (

    <div className="container mt-4">

      <h2 className="text-center mb-4">
        Platform Reports
      </h2>

      {/* ------------------------------------------------------ */}
      {/* PLATFORM ANALYTICS SUMMARY CARDS */}
      {/* Added colored dashboard classes for better UI */}
      {/* ------------------------------------------------------ */}

      <div className="row mb-4">

        {/* Total Payments */}

        <div className="col-md-4">

          {/* card-blue color class from dashboard.css */}

          <div className="card dashboard-card card-blue shadow-sm text-center p-3">

            <h6>Total Payments</h6>

            <h4>{payments.length}</h4>

          </div>

        </div>

        {/* Total Investors */}

        <div className="col-md-4">

          {/* card-green color class */}

          <div className="card dashboard-card card-green shadow-sm text-center p-3">

            <h6>Total Investors</h6>

            <h4>
              {new Set(payments.map(p => p.InvestorName)).size}
            </h4>

          </div>

        </div>

        {/* Total Shares Allocated */}

        <div className="col-md-4">

          {/* card-yellow color class */}

          <div className="card dashboard-card card-yellow shadow-sm text-center p-3">

            <h6>Total Shares Allocated</h6>

            <h4>
              {shares.reduce((sum, s) => sum + s.SharesAllocated, 0)}
            </h4>

          </div>

        </div>

      </div>

      {/* ------------------------------------------------------ */}
      {/* SHARE ALLOCATION REPORT */}
      {/* Wrapped table inside a card for better UI */}
      {/* ------------------------------------------------------ */}

      <div className="card shadow-sm p-3 mt-4">

        <h4 className="mb-3">
          Share Allocation Report
        </h4>

        {/* Added striped + hover + shadow for nicer table */}

        <table className="table table-striped table-hover table-bordered">

          {/* Dark header improves readability */}

          <thead className="table-dark">

            <tr>

              <th>Investor</th>

              <th>Campaign</th>

              <th>Shares Allocated</th>

              <th>Amount Invested</th>

            </tr>

          </thead>

          <tbody>

            {shares.map((s, index) => (

              <tr key={index}>

                <td>{s.InvestorName}</td>

                <td>{s.CampaignTitle}</td>

                <td>{s.SharesAllocated}</td>

                <td>₹{s.Amount}</td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* ------------------------------------------------------ */}
      {/* PAYMENT REPORT */}
      {/* Also wrapped in card and improved table style */}
      {/* ------------------------------------------------------ */}

      <div className="card shadow-sm p-3 mt-4">

        <h4 className="mb-3">
          Payment Reports
        </h4>

        <table className="table table-striped table-hover table-bordered">

          <thead className="table-dark">

            <tr>

              <th>Investor</th>

              <th>Campaign</th>

              <th>Amount</th>

              <th>Status</th>

              <th>Date</th>

            </tr>

          </thead>

          <tbody>

            {payments.map((p, index) => (

              <tr key={index}>

                <td>{p.InvestorName}</td>

                <td>{p.CampaignTitle}</td>

                <td>₹{p.Amount}</td>

                {/* Payment Status with colored badge */}

                <td>

                  <span
                    className={
                      p.PaymentStatus === "SUCCESS"
                        ? "badge bg-success"
                        : "badge bg-danger"
                    }
                  >

                    {p.PaymentStatus}

                  </span>

                </td>

                {/* Format date properly */}

                <td>

                  {p.PaymentDate
                    ? new Date(p.PaymentDate).toLocaleString()
                    : "N/A"}

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default AdminReports;