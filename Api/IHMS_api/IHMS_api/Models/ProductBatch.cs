namespace IHMS_api.Models
{
    public class ProductBatch
    {
        public string Id { get; set; } = new Guid().ToString();     // Prime
        public string ProductId { get; set; } = string.Empty;       // Foreign
        public string BatchCode { get; set; } = string.Empty;
        public string Barcode { get; set; } = string.Empty;
        public DateOnly ManufactureDate { get; set; }
        public DateOnly ExpiryDate { get; set; }
    }
}
