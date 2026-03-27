// Import authorization so we can restrict APIs to ADMIN users
using Microsoft.AspNetCore.Authorization;

// Import MVC controller features
using Microsoft.AspNetCore.Mvc;

// Import the campaign repository interface
using EquityCrowdfunding.API.Interfaces;

// Import Dapper so we can run SQL queries
using Dapper;

// Import database context
using EquityCrowdfunding.API.Data;

namespace EquityCrowdfunding.API.Controllers
{
    // Route for this controller will be: api/admin
    [Route("api/admin")]
    [ApiController]

    // Only ADMIN users can access these APIs
    [Authorize(Roles = "ADMIN")]
    public class AdminController : ControllerBase
    {
        // Repository to interact with Campaign database operations
        private readonly ICampaignRepository _campaignRepository;

        // Database context for direct queries
        private readonly DapperContext _context;

        // Constructor: dependency injection provides repository automatically
        public AdminController(ICampaignRepository campaignRepository, DapperContext context)
        {
            _campaignRepository = campaignRepository;
            _context = context;
        }

        // ------------------------------------------------------------
        // API: Get Pending Campaigns
        // Purpose:
        // Admin can view all campaigns waiting for approval
        // ------------------------------------------------------------
        [HttpGet("campaigns/pending")]
        public async Task<IActionResult> GetPendingCampaigns()
        {
            var campaigns = await _campaignRepository.GetPendingCampaignsAsync();

            return Ok(campaigns);
        }

        // ------------------------------------------------------------
        // API: Approve Campaign
        // Purpose:
        // Admin approves a campaign
        // Status becomes ACTIVE
        // ------------------------------------------------------------
        [HttpPost("campaigns/{id}/approve")]
        public async Task<IActionResult> ApproveCampaign(int id)
        {
            // Example admin id (later we can get it from JWT)
            int adminId = 1;

            await _campaignRepository.ApproveCampaignAsync(id, adminId, "Approved by admin");

            return Ok(new { message = "Campaign approved successfully" });
        }

        // ------------------------------------------------------------
        // API: Reject Campaign
        // Purpose:
        // Admin rejects a campaign
        // Status becomes REJECTED
        // ------------------------------------------------------------
        [HttpPost("campaigns/{id}/reject")]
        public async Task<IActionResult> RejectCampaign(int id)
        {
            int adminId = 1;

            await _campaignRepository.RejectCampaignAsync(id, adminId, "Rejected by admin");

            return Ok(new { message = "Campaign rejected successfully" });
        }

        // ------------------------------------------------------------
        // API: Get All Campaigns
        // Purpose:
        // Admin can view all campaigns in the platform
        // Includes ACTIVE, PENDING, REJECTED and COMPLETED
        // ------------------------------------------------------------
        [HttpGet("campaigns")]
        public async Task<IActionResult> GetAllCampaigns()
        {
            var query = @"
                SELECT
                    CampaignId,
                    Title,
                    FundingGoal,
                    AmountRaised,
                    TotalShares,
                    SharesSold,
                    Status,
                    CreatedAt
                FROM Campaigns
                ORDER BY CreatedAt DESC
            ";

            using var connection = _context.CreateConnection();

            var campaigns = await connection.QueryAsync(query);

            return Ok(campaigns);
        }

        // ------------------------------------------------------------
        // API: Platform Statistics
        // Purpose:
        // Admin can monitor the overall platform performance
        // Shows total campaigns, investors, investments and money raised
        // ------------------------------------------------------------
        [HttpGet("stats")]
        public async Task<IActionResult> GetPlatformStats()
        {
            var query = @"
                SELECT
                    (SELECT COUNT(*) FROM Campaigns) AS TotalCampaigns,
                    (SELECT COUNT(DISTINCT InvestorId) FROM Investments) AS TotalInvestors,
                    (SELECT COUNT(*) FROM Investments) AS TotalInvestments,
                    (SELECT ISNULL(SUM(Amount),0) FROM Investments) AS TotalRaised
            ";

            using var connection = _context.CreateConnection();

            var stats = await connection.QueryFirstOrDefaultAsync(query);

            return Ok(stats);
        }
    }
}