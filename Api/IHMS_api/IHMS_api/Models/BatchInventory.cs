using Google.Cloud.Firestore;
using System.Data.SqlTypes;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents the quantity of a specific product batch stored in a warehouse.
    /// </summary>
    /// <remarks>
    /// A batch inventory record links a product batch to a warehouse and records
    /// the quantity currently in stock along with its storage location.
    /// </remarks>
    [FirestoreData]
    public class BatchInventory : IEntity
    {
        /// <summary>
        /// Unique identifier of the batch inventory record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();  // Prime
        /// <summary>
        /// Unique identifier of the batch record.
        /// </summary>
        [FirestoreProperty]
        public string BatchId { get; set; } = string.Empty;     // Foreign
        /// <summary>
        /// Unique identifier of the warehouse record.
        /// </summary>
        [FirestoreProperty]
        public string WarehouseId { get; set; } = string.Empty; // Foreign
        /// <summary>
        /// Quantity of Products in the batch.
        /// </summary>
        [FirestoreProperty]
        public decimal Quantity { get; set; } = 1;
        /// <summary>
        /// Location of Batch.
        /// </summary>
        [FirestoreProperty]
        public string StorageLocation {  get; set; } = string.Empty;
    }
}
