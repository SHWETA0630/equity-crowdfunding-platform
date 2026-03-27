// Import authorization attribute so we can restrict API access based on user roles
// Import Dapper so we can execute SQL queries easily
using Dapper;
// Import our database helper class which provides SQL connection
using EquityCrowdfunding.API.Data;
using EquityCrowdfunding.API.DTOs;
using EquityCrowdfunding.API.Interfaces;
using EquityCrowdfunding.API.Repositories;
using Microsoft.AspNetCore.Authorization;
// Import MVC features like ControllerBase, IActionResult, HttpPost etc.
using Microsoft.AspNetCore.Mvc;

namespace EquityCrowdfunding.API.Controllers
{
    // This defines the base route for this controller
    // Example: api/campaign
    [Route("api/[controller]")]
    [ApiController]
    public class CampaignController : ControllerBase
    {
        // DapperContext helps us create a connection to SQL Server
        private readonly DapperContext _context;

        // Repository used for campaign database operations
        private readonly ICampaignRepository _campaignRepository;

        // Constructor: ASP.NET injects DapperContext automatically
        // Constructor receives database context and campaign repository
        public CampaignController(DapperContext context, ICampaignRepository campaignRepository)
        {
            _context = context;
            _campaignRepository = campaignRepository;
        }

        // ------------------------------------------------------------
        // API: Create Campaign
        // Purpose:
        // Allows a fundraiser to create a new campaign
        // Campaign is saved with Status = DRAFT
        // ------------------------------------------------------------

        [HttpPost]
        [Authorize(Roles = "FUNDRAISER")]
        public async Task<IActionResult> CreateCampaign(CreateCampaignDto request)
        {
            // Get logged-in user's id from JWT token
            var fundraiserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier).Value);

            // Call repository method to insert campaign into database
            var campaignId = await _campaignRepository.CreateCampaignAsync(fundraiserId, request);

            // Return response with created campaign id
            return Ok(new
            {
                message = "Campaign created successfully",
                campaignId = campaignId
            });
        }
        // API for investors to browse active campaigns
        // Only campaigns approved by admin (ACTIVE) will appear
        [HttpGet("active")]
        public async Task<IActionResult> GetActiveCampaigns()
        {
            var campaigns = await _campaignRepository.GetActiveCampaignsAsync();

            return Ok(campaigns);
        }
        // ------------------------------------------------------------
        // API: Submit Campaign
        // Purpose:
        // Allows a fundraiser to submit a campaign for admin approval
        // When submitted, campaign status changes from DRAFT → PENDING
        // ------------------------------------------------------------

        // Route will look like:
        // POST: api/campaign/5/submit
        [HttpPost("{id}/submit")]

        // Only users with role "FUNDRAISER" can access this API
        [Authorize(Roles = "FUNDRAISER")]
        public async Task<IActionResult> SubmitCampaign(int id)
        {
            // SQL query that updates the campaign status
            // It changes status to PENDING so admin can review it
            var query = @"
                UPDATE Campaigns
                SET Status = 'PENDING',
                    UpdatedAt = GETDATE()
                WHERE CampaignId = @CampaignId
            ";

            // Create a database connection using DapperContext
            using var connection = _context.CreateConnection();

            // Execute the SQL query
            // Dapper replaces @CampaignId with the value of 'id'
            await connection.ExecuteAsync(query, new { CampaignId = id });

            // Return success response to frontend
            return Ok(new { message = "Campaign submitted for admin approval" });
        }
        // ------------------------------------------------------------
        // API: Get Campaign Progress
        // Shows funding progress and shares remaining
        // ------------------------------------------------------------
        [HttpGet("{id}/progress")]
        public async Task<IActionResult> GetCampaignProgress(int id)
        {
            var progress = await _campaignRepository.GetCampaignProgressAsync(id);

            if (progress == null)
                return NotFound("Campaign not found");

            return Ok(progress);
        }
        // ------------------------------------------------------------
        // API: Fundraiser Campaign Dashboard
        // Purpose:
        // Allows fundraiser to see their campaigns, investors,
        // amount invested, shares allocated and progress
        // ------------------------------------------------------------

        [HttpGet("my-dashboard")]
        [Authorize(Roles = "FUNDRAISER")]
        public async Task<IActionResult> GetMyCampaignDashboard()
        {
            /*
            Get the logged-in user id from the JWT token.
            The token contains claims such as user id, email, and role.
            */

            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);

            /*
            If the claim does not exist, return Unauthorized.
            This prevents a server crash (500 error).
            */

            if (userIdClaim == null)
            {
                return Unauthorized("User ID not found in token");
            }

            /*
            Convert claim value to integer
            This is the FundraiserId stored in the database
            */

            var fundraiserId = int.Parse(userIdClaim.Value);

            /*
            Call repository method to fetch
            all campaigns created by this fundraiser
            */

            var dashboard = await _campaignRepository.GetCampaignDashboardAsync(fundraiserId);

            /*
            Return campaign dashboard data to frontend
            */

            return Ok(dashboard);
        }
    }
}