namespace IHMS_api.Models
{
    public class Hospital
    {
        public string Id { get; set; } = new Guid().ToString();     // Prime
        public string Name { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string ContactPerson {  get; set; } = string.Empty;
        public string ContactDetails { get; set; } = string.Empty;
    }
}
