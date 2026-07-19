using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a sales order placed by a hospital.
    /// </summary>
    /// <remarks>
    /// A sales order records the hospital placing the order, the assigned
    /// sales representative, order date, current status, and total value.
    /// </remarks>
    [FirestoreData]
    public class SalesOrder : IEntity
    {
        /// <summary>
        /// Unique identifier of the sales order record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime

        /// <summary>
        /// Unique identifier of the associated hospital.
        /// </summary>
        [FirestoreProperty]
        public string HospitalId { get; set; } = string.Empty; // Foreign

        /// <summary>
        /// Unique identifier of the assigned sales representative.
        /// </summary>
        [FirestoreProperty]
        public string SalesRepId { get; set; } = string.Empty; // Foreign

        /// <summary>
        /// Date the sales order was placed.
        /// </summary>
        [FirestoreProperty]
        public DateOnly OrderDate { get; set; }

        /// <summary>
        /// Current status of the sales order.
        /// </summary>
        [FirestoreProperty]
        public string Status { get; set; } = string.Empty;

        /// <summary>
        /// Total value of the sales order.
        /// </summary>
        [FirestoreProperty]
        public decimal TotalAmount { get; set; } = 0;
    }
}
