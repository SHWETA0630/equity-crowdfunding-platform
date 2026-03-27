using Microsoft.AspNetCore.Authorization; // Used to restrict access based on user roles
using Microsoft.AspNetCore.Mvc; // Provides controller and API related features
using System.Security.Claims; // Allows us to read user information stored in JWT token
using EquityCrowdfunding.API.DTOs; // DTO contains the data sent from frontend when making an investment
using EquityCrowdfunding.API.Interfaces; // Interface ensures the controller interacts with the repository correctly

namespace EquityCrowdfunding.API.Controllers
{
    // Base route for this controller
    // Example endpoint: api/investment
    [Route("api/[controller]")]
    [ApiController]
    public class InvestmentController : ControllerBase
    {
        // Repository used to perform investment-related database operations
        private readonly IInvestmentRepository _investmentRepository;

        // Constructor
        // ASP.NET automatically injects the InvestmentRepository implementation here
        public InvestmentController(IInvestmentRepository investmentRepository)
        {
            _investmentRepository = investmentRepository;
        }

        // Investor invests in a campaign
        // Only users with the INVESTOR role can access this API
        [Authorize(Roles = "INVESTOR")]

        // HTTP POST method for creating a new investment
        // Endpoint: POST /api/investment
        [HttpPost]
        public async Task<IActionResult> Invest(CreateInvestmentDto request)
        {
            try
            {
                // Extract the InvestorId from the JWT token
                // The NameIdentifier claim contains the UserId of the logged-in user
                var investorId = int.Parse(
                    User.FindFirst(ClaimTypes.NameIdentifier).Value
                );

                /*
                ------------------------------------------------------------
                Basic Payment Check
                ------------------------------------------------------------
                We only ensure Razorpay returned a PaymentId.
                This confirms payment was completed before creating investment.
                ------------------------------------------------------------
                */

                if (string.IsNullOrEmpty(request.RazorpayPaymentId))
                {
                    return BadRequest(new
                    {
                        message = "Payment not completed"
                    });
                }

                /*
                ------------------------------------------------------------
                Validate Request Data
                ------------------------------------------------------------
                */

                if (request.CampaignId <= 0)
                {
                    return BadRequest(new
                    {
                        message = "Invalid campaign"
                    });
                }

                if (request.Amount <= 0)
                {
                    return BadRequest(new
                    {
                        message = "Invalid investment amount"
                    });
                }

                /*
                ------------------------------------------------------------
                Payment Verified
                Now we create the investment in the database
                ------------------------------------------------------------
                */

                // Call the repository method to create the investment in the database
                var investmentId = await _investmentRepository.CreateInvestmentAsync(investorId, request);

                // Return success response with the created investment ID
                return Ok(new
                {
                    message = "Investment successful",
                    investmentId
                });
            }
            catch (Exception ex)
            {
                // If any error happens in repository, return readable message instead of 500 crash
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // ------------------------------------------------------------
        // API: Get My Investments
        // Purpose:
        // Allows an investor to see all investments they have made
        // ------------------------------------------------------------
        [Authorize(Roles = "INVESTOR")]
        [HttpGet("my")]
        public async Task<IActionResult> GetMyInvestments()
        {
            // Get investor id from JWT token
            var investorId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier).Value
            );

            // Fetch investments from repository
            var investments = await _investmentRepository.GetInvestmentsByInvestorAsync(investorId);

            // Return investment list
            return Ok(investments);
        }

        // ------------------------------------------------------------
        // API: Investor Dashboard
        // Returns summary of investor investments
        // ------------------------------------------------------------
        [Authorize(Roles = "INVESTOR")]
        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard()
        {
            var investorId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier).Value
            );

            var dashboard = await _investmentRepository.GetInvestorDashboardAsync(investorId);

            return Ok(dashboard);
        }
    }
}