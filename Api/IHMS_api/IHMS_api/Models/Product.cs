namespace IHMS_api.Models
{
    public class Product
    {
        public string Id { get; set; } = new Guid().ToString(); // Prime
        public string ManufacturerId { get; set; } = string.Empty;
        public string ProductName {  get; set; } = string.Empty;
        public string SerialNumber {  get; set; } = string.Empty;
        public string NAPPI { get; set; } = string.Empty;
        public string Catergory { get; set; } = string.Empty;
        public decimal DesiredShelfQuantity { get; set; } = 0;
        public decimal QuantityOnHand { get; set; } = 0;
        public decimal PurchasePrice { get; set; } = 0; 
        public decimal ExchangeRateAtPurch { get; set; } = 0;
        public string Currency { get; set; } = string.Empty;
    }
}
