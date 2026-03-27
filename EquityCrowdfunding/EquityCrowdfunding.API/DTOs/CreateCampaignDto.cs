public class CreateCampaignDto
{
    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public decimal FundingGoal { get; set; }

    public int TotalShares { get; set; }

    public decimal PricePerShare { get; set; }

    public DateTime? StartDate { get; set; }

    public DateTime? EndDate { get; set; }
}