namespace IHMS_api.Models
{
    public class Invoice
    {
        public string Id { get; set; } = new Guid().ToString(); // Prime
        public string OrderId { get; set; } = string.Empty;        // Foreign
        public decimal Amount { get; set; } = 0;
        public string PaymentStatus { get; set; } = "Unpaid";
        public DateOnly InvoiceDate { get; set; }
    }
}
