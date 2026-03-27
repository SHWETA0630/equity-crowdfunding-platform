using Dapper; // Dapper is used to execute SQL queries easily
using System.Data; // This allows us to work with database connections
using EquityCrowdfunding.API.DTOs; // DTO contains the data sent from frontend when creating an investment
using EquityCrowdfunding.API.Interfaces; // Interface ensures this repository implements required investment methods

namespace EquityCrowdfunding.API.Repositories
{
    // Repository responsible for handling all database operations related to investments
    public class InvestmentRepository : IInvestmentRepository
    {
        // Database connection object injected using dependency injection
        // Dapper will use this connection to execute SQL queries
        private readonly IDbConnection _dbConnection;

        // Constructor
        // ASP.NET automatically provides the database connection when this repository is created
        public InvestmentRepository(IDbConnection dbConnection) 
        {
            _dbConnection = dbConnection;
        }

        // This method creates a new investment made by an investor in a campaign
        public async Task<int> CreateInvestmentAsync(int investorId, CreateInvestmentDto request)
        {
            // ------------------------------------------------------------
            // Step 1: Fetch campaign details from database
            // We need price per share, total shares and shares already sold
            // ------------------------------------------------------------
            var campaign = await _dbConnection.QueryFirstOrDefaultAsync(
                "SELECT PricePerShare, TotalShares, SharesSold, FundingGoal, AmountRaised, Status FROM Campaigns WHERE CampaignId = @CampaignId",
                new { request.CampaignId });

            // If campaign does not exist, stop the process
            if (campaign == null)
                throw new Exception("Campaign not found");

            // ------------------------------------------------------------
            // Prevent investing in campaigns that are already completed
            // ------------------------------------------------------------
            if (campaign.Status == "COMPLETED")
                throw new Exception("This campaign is already completed");

            // ------------------------------------------------------------
            // Step 2: Get price per share
            // Example: ₹500 per share
            // ------------------------------------------------------------
            decimal pricePerShare = Convert.ToDecimal(campaign.PricePerShare ?? 0);

            if (pricePerShare <= 0)
                throw new Exception("Invalid campaign share price");

            // ------------------------------------------------------------
            // Step 3: Calculate number of shares investor will receive
            // Example:
            // amount = 5000
            // pricePerShare = 500
            // shares = 10
            // ------------------------------------------------------------
            int shares = (int)(request.Amount / pricePerShare);

            if (shares <= 0)
                throw new Exception("Investment amount too small to buy shares");

            // ------------------------------------------------------------
            // Step 4: Check if enough shares are available
            // availableShares = TotalShares - SharesSold
            // ------------------------------------------------------------
            int availableShares = campaign.TotalShares - campaign.SharesSold;

            if (shares > availableShares)
                throw new Exception("Not enough shares available for this investment");

            // ------------------------------------------------------------
            // Step 5: Insert the investment record
            // This creates a row in the Investments table
            // ------------------------------------------------------------
            var insertInvestmentQuery = @"
        INSERT INTO Investments
        (InvestorId, CampaignId, Amount, SharesAllocated, Status, CreatedAt)
        VALUES
        (@InvestorId, @CampaignId, @Amount, @SharesAllocated, 'SUCCESS', GETDATE());

        SELECT CAST(SCOPE_IDENTITY() as int);
    ";

            // Execute query and get the new InvestmentId
            var investmentId = await _dbConnection.ExecuteScalarAsync<int>(insertInvestmentQuery, new
            {
                InvestorId = investorId,
                request.CampaignId,
                request.Amount,
                SharesAllocated = shares
            });

            // ------------------------------------------------------------
            // Step 5.1: Insert payment record
            // Store Razorpay payment reference
            // ------------------------------------------------------------
            var paymentQuery = @"
                INSERT INTO Payments
                (InvestmentId, Amount, PaymentStatus, TransactionRef, PaymentGateway, PaymentDate)
                VALUES
                (@InvestmentId, @Amount, 'SUCCESS', @TransactionRef, 'RAZORPAY', GETDATE())
            ";

            await _dbConnection.ExecuteAsync(paymentQuery, new
            {
                InvestmentId = investmentId,
                request.Amount,
                TransactionRef = request.RazorpayPaymentId
            });

            // ------------------------------------------------------------
            // Step 5.2: Allocate shares to the investor
            // This records how many shares the investor received
            // This data will be used in share allocation reports
            // ------------------------------------------------------------
            // ------------------------------------------------------------
            // Step 5.2: Allocate shares to the investor
            // This records how many shares the investor received
            // This data will be used in share allocation reports
            // ------------------------------------------------------------
            var shareAllocationQuery = @"
            INSERT INTO ShareAllocations
            (InvestmentId, InvestorId, CampaignId, SharesAllocated, PricePerShare, AllocatedAt, AllocationDate)
            VALUES
            (@InvestmentId, @InvestorId, @CampaignId, @SharesAllocated, @PricePerShare, GETDATE(), GETDATE())
            ";

            await _dbConnection.ExecuteAsync(shareAllocationQuery, new
            {
                InvestmentId = investmentId,
                InvestorId = investorId,
                CampaignId = request.CampaignId,
                SharesAllocated = shares,
                PricePerShare = pricePerShare
            });

            // ------------------------------------------------------------
            // Step 6: Update campaign progress
            // Increase AmountRaised and SharesSold
            // If funding goal is reached → mark campaign as COMPLETED
            // ------------------------------------------------------------
            var updateCampaignQuery = @"
        UPDATE Campaigns
        SET
            AmountRaised = AmountRaised + @Amount,
            SharesSold = SharesSold + @SharesAllocated,
            Status = CASE 
                        WHEN AmountRaised + @Amount >= FundingGoal 
                        THEN 'COMPLETED'
                        ELSE Status
                     END,
            UpdatedAt = GETDATE()
        WHERE CampaignId = @CampaignId
    ";

            await _dbConnection.ExecuteAsync(updateCampaignQuery, new
            {
                request.CampaignId,
                request.Amount,
                SharesAllocated = shares
            });

            // ------------------------------------------------------------
            // Step 7: Return the investment id to the API
            // ------------------------------------------------------------
            return investmentId;
        }

        // ------------------------------------------------------------
        // This method returns all investments made by a specific investor
        // It will be used when the investor wants to see their portfolio
        // Example: "My Investments" page in the frontend
        // ------------------------------------------------------------
        public async Task<IEnumerable<object>> GetInvestmentsByInvestorAsync(int investorId)
        {
            var query = @"
                SELECT 
                    i.InvestmentId,
                    i.InvestorId,
                    i.CampaignId,
                    c.Title,
                    i.Amount,
                    i.SharesAllocated,
                    i.Status,
                    i.CreatedAt
                FROM Investments i
                INNER JOIN Campaigns c
                    ON i.CampaignId = c.CampaignId
                WHERE i.InvestorId = @InvestorId
                ORDER BY i.CreatedAt DESC
            ";

            var investments = await _dbConnection.QueryAsync<object>(query, new
            {
                InvestorId = investorId
            });

            return investments;
        }

        // ------------------------------------------------------------
        // This method returns dashboard summary for an investor
        // It shows overall investment statistics
        // Example: Total money invested, total shares owned etc.
        // This will be used in the Investor Dashboard
        // ------------------------------------------------------------
        public async Task<object> GetInvestorDashboardAsync(int investorId)
        {
            var query = @"
                SELECT
                    SUM(Amount) AS TotalInvested,
                    SUM(SharesAllocated) AS TotalSharesOwned,
                    COUNT(DISTINCT CampaignId) AS TotalCampaignsInvested,
                    COUNT(*) AS TotalInvestments
                FROM Investments
                WHERE InvestorId = @InvestorId
            ";

            var dashboard = await _dbConnection.QueryFirstOrDefaultAsync<object>(query, new
            {
                InvestorId = investorId
            });

            return dashboard;
        }
    }
}