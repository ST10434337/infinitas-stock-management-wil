using System.Data.SqlTypes;

namespace IHMS_api.Models
{
    public class BatchInventory
    {
        public string Id { get; set; } = new Guid().ToString();  // Prime
        public string BatchId { get; set; } = string.Empty;     // Foreign
        public string WarehouseId { get; set; } = string.Empty; // Foreign
        public decimal Quantity { get; set; } = 0;
        public string StorageLocation {  get; set; } = string.Empty;
    }
}
