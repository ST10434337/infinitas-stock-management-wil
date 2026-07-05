namespace IHMS_api.Models
{
    public class ProductMovement
    {
        public string Id { get; set; } = new Guid().ToString(); // Prime
        public string BatchId { get; set; } = string.Empty;     // Foreign
        public string From { get; set; } = string.Empty;
        public string To { get; set; } = string.Empty;
        public DateOnly MovementDate { get; set; } 
        public string Status {  get; set; } = string.Empty;
    }
}
