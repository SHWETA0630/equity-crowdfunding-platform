using EquityCrowdfunding.API.DTOs;

namespace EquityCrowdfunding.API.Interfaces
{
    public interface IInvestmentRepository
    {
        // Creates a new investment
        Task<int> CreateInvestmentAsync(int investorId, CreateInvestmentDto request);

        // Returns all investments made by a specific investor
        Task<IEnumerable<object>> GetInvestmentsByInvestorAsync(int investorId);
        // Returns dashboard summary for an investor
        Task<object> GetInvestorDashboardAsync(int investorId);
    }
}