namespace IHMS_api.Models
{
    public class QuotationItem
    {
        public string Id { get; set; } = new Guid().ToString();     // Prime
        public string QuatationId { get ; set; } = string.Empty;    // Foreign
        public string ProductId { get; set; } = string.Empty;       // Foreign
        public int Quantity { get; set; } =0;
        public decimal QoutedPrice { get; set; } = 0;
    }
}
