namespace EquityCrowdfunding.API.DTOs
{
    public class CreateInvestmentDto
    {
        public int CampaignId { get; set; }
        public decimal Amount { get; set; }

        public string? RazorpayPaymentId { get; set; }
        public string? RazorpayOrderId { get; set; }
        public string? RazorpaySignature { get; set; }
    }
}
