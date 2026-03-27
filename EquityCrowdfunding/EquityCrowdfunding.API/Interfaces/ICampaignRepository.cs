using EquityCrowdfunding.API.DTOs;

namespace EquityCrowdfunding.API.Interfaces
{
    public interface ICampaignRepository
    {
        Task<int> CreateCampaignAsync(int fundraiserId, CreateCampaignDto request);//used when fundraiser creates a campaign

        Task<IEnumerable<object>> GetCampaignsByFundraiserAsync(int fundraiserId);//shows My Campaigns or the fundraiser dashboard

        Task<object?> GetCampaignByIdAsync(int campaignId);//used when opening campaign details page

        Task<IEnumerable<object>> GetPendingCampaignsAsync();//for admin waiting for approval
        Task<IEnumerable<object>> GetActiveCampaignsAsync();

        Task ApproveCampaignAsync(int campaignId, int adminId, string remarks);

        Task RejectCampaignAsync(int campaignId, int adminId, string remarks);
        Task<object?> GetCampaignProgressAsync(int campaignId);
        Task<IEnumerable<object>> GetCampaignDashboardAsync(int fundraiserId);
    }
}