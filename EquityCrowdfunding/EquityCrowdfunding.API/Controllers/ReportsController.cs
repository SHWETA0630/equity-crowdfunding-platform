using Microsoft.AspNetCore.Mvc;
using EquityCrowdfunding.API.Interfaces;

namespace EquityCrowdfunding.API.Controllers
{
    [Route("api/reports")]
    [ApiController]
    public class ReportsController : ControllerBase
    {
        // Repository used to fetch report data from database
        private readonly IReportRepository _reportRepository;

        // Constructor
        // ASP.NET automatically injects the repository here
        public ReportsController(IReportRepository reportRepository)
        {
            _reportRepository = reportRepository;
        }

        // ------------------------------------------------------------
        // Payment Report API
        // Shows all payments made in the system
        // ------------------------------------------------------------
        [HttpGet("payments")]
        public async Task<IActionResult> GetPayments()
        {
            // Fetch payment report from repository
            var payments = await _reportRepository.GetPaymentReportAsync();

            // Return the payment report
            return Ok(payments);
        }

        // ------------------------------------------------------------
        // Share Allocation Report
        // Shows how many shares investors own
        // ------------------------------------------------------------
        [HttpGet("shares")]
        public async Task<IActionResult> GetShares()
        {
            // Fetch share allocation report from repository
            var shares = await _reportRepository.GetShareAllocationReportAsync();

            // Return the share allocation report
            return Ok(shares);
        }
    }
}