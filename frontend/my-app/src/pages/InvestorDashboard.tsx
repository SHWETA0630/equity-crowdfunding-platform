import { useEffect, useState } from "react";
import api from "../services/api";

/*
Investment Interface

Matches the backend response exactly.
*/

interface Investment {

  InvestmentId: number;
  Title: string;
  Amount: number;
  SharesAllocated: number;
  CreatedAt: string;

}

/*
Investor Dashboard
*/

function InvestorDashboard() {

  const [investments, setInvestments] = useState<Investment[]>([]);

  useEffect(() => {

    const fetchInvestments = async () => {

      try {

        const token = localStorage.getItem("token");

        const response = await api.get(
          "/Investment/my",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setInvestments(response.data);

      } catch (error) {

        console.error("Error fetching investments", error);

      }

    };

    fetchInvestments();

  }, []);

  return (

    <div className="container mt-4">

      <h2 className="mb-4">My Investments</h2>

      <table className="table table-striped">

        <thead>
          <tr>
            <th>Campaign</th>
            <th>Amount Invested</th>
            <th>Shares</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>

          {investments.map((inv) => (

            <tr key={inv.InvestmentId}>

              <td>{inv.Title}</td>

              <td>₹{inv.Amount}</td>

              <td>{inv.SharesAllocated}</td>

              <td>{new Date(inv.CreatedAt).toLocaleDateString()}</td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}

export default InvestorDashboard;