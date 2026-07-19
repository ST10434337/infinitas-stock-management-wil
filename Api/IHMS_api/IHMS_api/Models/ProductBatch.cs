using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a manufactured batch of a product.
    /// </summary>
    /// <remarks>
    /// A product batch stores batch-specific information, including its batch code,
    /// barcode, manufacture date, and expiry date.
    /// </remarks>
    [FirestoreData]
    public class ProductBatch : IEntity
    {
        /// <summary>
        /// Unique identifier of the product batch record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();     // Prime

        /// <summary>
        /// Unique identifier of the associated product.
        /// </summary>
        [FirestoreProperty]
        public string ProductId { get; set; } = string.Empty;       // Foreign

        /// <summary>
        /// Batch code assigned to the product batch.
        /// </summary>
        [FirestoreProperty]
        public string BatchCode { get; set; } = string.Empty;

        /// <summary>
        /// Barcode assigned to the product batch.
        /// </summary>
        [FirestoreProperty]
        public string Barcode { get; set; } = string.Empty;

        /// <summary>
        /// Date the product batch was manufactured.
        /// </summary>
        [FirestoreProperty]
        public DateOnly ManufactureDate { get; set; }

        /// <summary>
        /// Expiry date of the product batch.
        /// </summary>
        [FirestoreProperty]
        public DateOnly ExpiryDate { get; set; }
    }
}
