using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents an invoice issued for a sales order.
    /// </summary>
    /// <remarks>
    /// An invoice records the amount due, payment status, and the date
    /// it was issued for a sales order.
    /// </remarks>
    [FirestoreData]
    public class Invoice : IEntity
    {
        /// <summary>
        /// Unique identifier of the invoice record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime
        /// <summary>
        /// Unique identifier of the associated sales order.
        /// </summary>
        [FirestoreProperty]
        public string OrderId { get; set; } = string.Empty;        // Foreign
        /// <summary>
        /// Total amount due on the invoice.
        /// </summary>
        [FirestoreProperty]
        public decimal Amount { get; set; } = 0;
        /// <summary>
        /// Current payment status of the invoice.
        /// </summary>
        [FirestoreProperty]
        public string PaymentStatus { get; set; } = "Unpaid";
        /// <summary>
        /// Date the invoice was issued.
        /// </summary>
        [FirestoreProperty]
        public DateOnly InvoiceDate { get; set; }
    }
}
