using Dapper;
using System.Data;
using EquityCrowdfunding.API.Interfaces;

namespace EquityCrowdfunding.API.Repositories
{
    // ------------------------------------------------------------
    // Report Repository
    // Handles all reporting queries used in the Admin dashboard
    // Examples:
    // - Payment reports
    // - Share allocation reports
    // ------------------------------------------------------------
    public class ReportRepository : IReportRepository
    {
        // Database connection injected using dependency injection
        private readonly IDbConnection _dbConnection;

        public ReportRepository(IDbConnection dbConnection)
        {
            _dbConnection = dbConnection;
        }

        // ------------------------------------------------------------
        // Payment Report
        // Shows all payment transactions made by investors
        // This includes successful or failed payments.
        //
        // Tables Used:
        // Payments -> stores payment transactions
        // Investments -> links payment to investor & campaign
        // Users -> investor details
        // Campaigns -> campaign information
        // ------------------------------------------------------------
        public async Task<IEnumerable<object>> GetPaymentReportAsync()
        {
            /*
            This query joins multiple tables so that the admin
            can see meaningful data such as:

            - Investor Name
            - Campaign Title
            - Amount Paid
            - Payment Status
            - Payment Gateway
            - Transaction Reference
            - Payment Date
            */

            var query = @"  
                SELECT  
                    u.FullName AS InvestorName,      -- Name of the investor
                    c.Title AS CampaignTitle,        -- Campaign where investment was made
                    p.Amount,                        -- Amount paid
                    p.PaymentStatus,                 -- SUCCESS / FAILED
                    p.TransactionRef,                -- Payment gateway transaction reference
                    p.PaymentGateway,                -- Example: RAZORPAY
                    p.PaymentDate                    -- Date and time when payment occurred
                FROM Payments p

                -- Link payment to the investment record
                INNER JOIN Investments i
                    ON p.InvestmentId = i.InvestmentId

                -- Get investor name
                INNER JOIN Users u
                    ON i.InvestorId = u.UserId

                -- Get campaign title
                INNER JOIN Campaigns c
                    ON i.CampaignId = c.CampaignId

                -- Latest payments appear first
                ORDER BY p.PaymentDate DESC
            ";

            return await _dbConnection.QueryAsync<object>(query);
        }

        // ------------------------------------------------------------
        // Share Allocation Report
        //
        // Purpose:
        // Shows how many TOTAL shares each investor owns
        // in each campaign.
        //
        // This is different from the payment report because
        // investors may invest multiple times in the same campaign.
        //
        // So we SUM the shares and total investment.
        //
        // Tables Used:
        // Investments -> stores shares allocated
        // Users -> investor names
        // Campaigns -> campaign titles
        // ------------------------------------------------------------
        public async Task<IEnumerable<object>> GetShareAllocationReportAsync()
        {
            /*
            Example scenario:

            Khushi invests 3 times:
            ₹1000 -> 2 shares
            ₹2000 -> 4 shares
            ₹2000 -> 4 shares

            Instead of showing 3 rows, the report should show:

            Khushi | Smart FinTech Lending | 10 shares | ₹5000

            That is why we use SUM() and GROUP BY.
            */

            var query = @"  
                SELECT  
                    u.FullName AS InvestorName,           -- Investor name
                    c.Title AS CampaignTitle,             -- Campaign invested in

                    SUM(i.SharesAllocated) AS SharesAllocated, -- Total shares owned

                    SUM(i.Amount) AS Amount               -- Total money invested

                FROM Investments i

                -- Join to get investor name
                INNER JOIN Users u
                    ON i.InvestorId = u.UserId

                -- Join to get campaign title
                INNER JOIN Campaigns c
                    ON i.CampaignId = c.CampaignId

                -- Group results so each investor appears once per campaign
                GROUP BY
                    u.FullName,
                    c.Title

                -- Sort report for better readability
                ORDER BY
                    c.Title,
                    u.FullName
            ";

            return await _dbConnection.QueryAsync<object>(query);
        }
    }
}