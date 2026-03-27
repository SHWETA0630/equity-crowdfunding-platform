namespace EquityCrowdfunding.API.Interfaces
{
    public interface IReportRepository
    {
        Task<IEnumerable<object>> GetPaymentReportAsync();

        Task<IEnumerable<object>> GetShareAllocationReportAsync();
    }
}