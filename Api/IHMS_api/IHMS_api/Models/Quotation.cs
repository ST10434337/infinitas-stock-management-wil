namespace IHMS_api.Models
{
    public class Quotation
    {
        public string Id { get; set; } = new Guid().ToString();     // Prime
        public string Hospital { get; set; } = string.Empty;       // Foreign
        public DateOnly DateCreated { get; set; }
        public string Status { get; set; } = "Not Supplied";
    }
}
