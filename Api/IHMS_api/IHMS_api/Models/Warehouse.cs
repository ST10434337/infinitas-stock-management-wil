namespace IHMS_api.Models
{
    public class Warehouse
    {
        public string Id { get; set; } = new Guid().ToString(); // Prime
        public string Name { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
    }
}
