using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents the movement of a product batch between locations.
    /// </summary>
    /// <remarks>
    /// A product movement records the transfer of a product batch,
    /// including its origin, destination, movement date, and current status.
    /// </remarks>
    [FirestoreData]
    public class ProductMovement : IEntity
    {
        /// <summary>
        /// Unique identifier of the product movement record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime

        /// <summary>
        /// Unique identifier of the associated product batch.
        /// </summary>
        [FirestoreProperty]
        public string BatchId { get; set; } = string.Empty; // Foreign

        /// <summary>
        /// Origin of the product movement.
        /// </summary>
        [FirestoreProperty]
        public string From { get; set; } = string.Empty;

        /// <summary>
        /// Destination of the product movement.
        /// </summary>
        [FirestoreProperty]
        public string To { get; set; } = string.Empty;

        /// <summary>
        /// Date the product movement occurred.
        /// </summary>
        [FirestoreProperty]
        public DateOnly MovementDate { get; set; }

        /// <summary>
        /// Current status of the product movement.
        /// </summary>
        [FirestoreProperty]
        public string Status { get; set; } = string.Empty;
    }
}
