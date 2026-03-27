using Dapper; // Dapper is used to execute SQL queries easily
using System.Data; // This allows us to work with database connections
using EquityCrowdfunding.API.DTOs; // DTO contains the data sent from frontend when creating a campaign
using EquityCrowdfunding.API.Interfaces; // Interface ensures this repository implements required campaign methods

namespace EquityCrowdfunding.API.Repositories
{
    // This class implements the campaign repository interface
    // It will contain all database operations related to campaigns
    public class CampaignRepository : ICampaignRepository
    {
        // Database connection object (injected using dependency injection)
        // Dapper will use this connection to execute SQL queries
        private readonly IDbConnection _dbConnection;

        // Constructor
        // ASP.NET automatically provides the database connection when this repository is created
        public CampaignRepository(IDbConnection dbConnection)
        {
            _dbConnection = dbConnection;
        }

        // Admin approves a campaign
        // This will update campaign status to ACTIVE and store approval details
        public async Task ApproveCampaignAsync(int campaignId, int adminId, string remarks)
        {
            var query = @"
                UPDATE Campaigns
                SET Status = 'ACTIVE',
                    UpdatedAt = GETDATE()
                WHERE CampaignId = @CampaignId
            ";

            await _dbConnection.ExecuteAsync(query, new
            {
                CampaignId = campaignId
            });
        }

        // Fundraiser creates a new campaign
        // This method will insert a new campaign record into the Campaigns table
        // It returns the CampaignId of the newly created campaign
        public async Task<int> CreateCampaignAsync(int fundraiserId, CreateCampaignDto request)
        {
            // SQL query to insert a new campaign
            var query = @"
        INSERT INTO Campaigns
        (FundraiserId, Title, Description, FundingGoal, TotalShares, PricePerShare, StartDate, EndDate, Status, CreatedAt)
        VALUES
        (@FundraiserId, @Title, @Description, @FundingGoal, @TotalShares, @PricePerShare, @StartDate, @EndDate, 'DRAFT', GETDATE());

        SELECT CAST(SCOPE_IDENTITY() as int);
    ";

            // Parameters that will be passed to the SQL query
            var parameters = new
            {
                FundraiserId = fundraiserId,
                request.Title,
                request.Description,
                request.FundingGoal,
                request.TotalShares,
                request.PricePerShare,
                request.StartDate,
                request.EndDate
            };

            // Execute query using Dapper and return the new CampaignId
            var campaignId = await _dbConnection.ExecuteScalarAsync<int>(query, parameters);

            return campaignId;
        }
        // Get all campaigns that are currently ACTIVE
        // Investors will use this API to browse available investment opportunities
        public async Task<IEnumerable<object>> GetActiveCampaignsAsync()
        {
            var query = @"
        SELECT
            CampaignId,
            Title,
            Description,
            FundingGoal,
            AmountRaised,
            TotalShares,
            SharesSold,
            PricePerShare,
            Status,
            CreatedAt
        FROM Campaigns
        WHERE Status = 'ACTIVE'
        ORDER BY CreatedAt DESC
    ";

            var campaigns = await _dbConnection.QueryAsync<object>(query);

            return campaigns;
        }

        // Fetch a single campaign by its ID
        // Used when viewing campaign details
        public async Task<object?> GetCampaignByIdAsync(int campaignId)
        {
            var query = @"
                SELECT 
                    CampaignId,
                    FundraiserId,
                    Title,
                    Description,
                    FundingGoal,
                    AmountRaised,
                    TotalShares,
                    SharesSold,
                    PricePerShare,
                    Status,
                    CreatedAt
                FROM Campaigns
                WHERE CampaignId = @CampaignId
            ";

            var campaign = await _dbConnection.QueryFirstOrDefaultAsync<object>(query, new
            {
                CampaignId = campaignId
            });

            return campaign;
        }

        // Get all campaigns created by a specific fundraiser
        // Used in the "My Campaigns" page for fundraisers
        public async Task<IEnumerable<object>> GetCampaignsByFundraiserAsync(int fundraiserId)
        {
            var query = @"
        SELECT 
            CampaignId,
            Title,
            Description,
            FundingGoal,
            AmountRaised,
            TotalShares,
            SharesSold,
            PricePerShare,
            Status,
            CreatedAt
        FROM Campaigns
        WHERE FundraiserId = @FundraiserId
        ORDER BY CreatedAt DESC
    ";

            // Execute the query using Dapper - it replaces: @FundraiserId with the value sent from the API.
            var campaigns = await _dbConnection.QueryAsync<object>(query, new { FundraiserId = fundraiserId });

            return campaigns;
        }

        // Get all campaigns that are waiting for admin approval
        // Used in the admin dashboard
        // This method fetches all campaigns that are waiting for admin approval
        // Admin dashboard will use this API to review pending campaigns
        public async Task<IEnumerable<object>> GetPendingCampaignsAsync()
        {
            // SQL query to fetch campaigns where status is PENDING
            var query = @"
        SELECT
            CampaignId,
            FundraiserId,
            Title,
            Description,
            FundingGoal,
            AmountRaised,
            TotalShares,
            SharesSold,
            PricePerShare,
            Status,
            CreatedAt
        FROM Campaigns
        WHERE Status = 'PENDING'
        ORDER BY CreatedAt DESC
    ";

            // Execute the query using Dapper
            var campaigns = await _dbConnection.QueryAsync<object>(query);

            // Return list of pending campaigns
            return campaigns;
        }

        // Admin rejects a campaign
        // This will update campaign status to REJECTED and store rejection remarks
        public async Task RejectCampaignAsync(int campaignId, int adminId, string remarks)
        {
            var query = @"
                UPDATE Campaigns
                SET Status = 'REJECTED',
                    UpdatedAt = GETDATE()
                WHERE CampaignId = @CampaignId
            ";

            await _dbConnection.ExecuteAsync(query, new
            {
                CampaignId = campaignId
            });
        }
        // ------------------------------------------------------------
        // Get progress details of a specific campaign
        // Shows funding percentage and share availability
        // ------------------------------------------------------------
        // ------------------------------------------------------------
// Get progress details of a specific campaign
// Shows funding percentage and share availability
// ------------------------------------------------------------
public async Task<object?> GetCampaignProgressAsync(int campaignId)
{
    var query = @"
    SELECT
        CampaignId,
        FundingGoal,
        AmountRaised,
        TotalShares,
        SharesSold,
        (TotalShares - SharesSold) AS SharesRemaining,
        CASE 
            WHEN FundingGoal = 0 THEN 0
            ELSE (AmountRaised * 100.0 / FundingGoal)
        END AS PercentageFunded
    FROM Campaigns
    WHERE CampaignId = @CampaignId
";

    var progress = await _dbConnection.QueryFirstOrDefaultAsync<object>(
        query,
        new { CampaignId = campaignId }
    );

    return progress;
}


// ------------------------------------------------------------
// Fundraiser Campaign Dashboard
// Purpose:
// Allows fundraiser to view all campaigns they created
// along with investor details, investment amount and shares.
// This will be used in the Fundraiser Dashboard page.
// ------------------------------------------------------------
public async Task<IEnumerable<object>> GetCampaignDashboardAsync(int fundraiserId)
{
    // SQL query to fetch campaign details along with investor data
    // LEFT JOIN ensures campaigns are shown even if no one invested yet
    var query = @"
        SELECT
            c.CampaignId,
            c.Title,
            c.FundingGoal,
            c.AmountRaised,
            c.TotalShares,
            c.SharesSold,
            c.Status,

            i.InvestmentId,
            i.Amount,
            i.SharesAllocated,
            i.CreatedAt,

            u.FullName AS InvestorName

        FROM Campaigns c

        LEFT JOIN Investments i
            ON c.CampaignId = i.CampaignId

        LEFT JOIN Users u
            ON i.InvestorId = u.UserId

        WHERE c.FundraiserId = @FundraiserId

        ORDER BY c.CampaignId, i.CreatedAt DESC
    ";

    // Execute the query using Dapper
    var dashboardData = await _dbConnection.QueryAsync<object>(
        query,
        new { FundraiserId = fundraiserId }
    );

    return dashboardData;
}
    }
}