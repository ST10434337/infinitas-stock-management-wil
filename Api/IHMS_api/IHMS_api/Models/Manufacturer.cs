namespace IHMS_api.Models
{
    public class Manufacturer
    {
        public string Id { get; set; } = new Guid().ToString();     // Prime
        public string Name { get; set; } = string.Empty;
        public string Country { get; set; } = string.Empty;
        public string ContactDetails { get; set; } = string.Empty;
    }
}
