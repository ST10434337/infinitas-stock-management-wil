using Google.Cloud.Firestore;
using System.Data.SqlTypes;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class BatchInventory : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();  // Prime
        [FirestoreProperty]
        public string BatchId { get; set; } = string.Empty;     // Foreign
        [FirestoreProperty]
        public string WarehouseId { get; set; } = string.Empty; // Foreign
        [FirestoreProperty]
        public decimal Quantity { get; set; } = 0;
        [FirestoreProperty]
        public string StorageLocation {  get; set; } = string.Empty;
    }
}
