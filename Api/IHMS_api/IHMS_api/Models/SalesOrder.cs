namespace IHMS_api.Models
{
    public class SalesOrder
    {
        public string Id { get; set; } = new Guid().ToString(); // Prime
        public string HospitalId { get; set; } = string.Empty;  // Foreign
        public string SalesRepId { get; set; } = string.Empty;  // Foreign
        public DateOnly OrderDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; } = 0;
    }
}
