using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class Invoice : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime
        [FirestoreProperty]
        public string OrderId { get; set; } = string.Empty;        // Foreign
        [FirestoreProperty]
        public decimal Amount { get; set; } = 0;
        [FirestoreProperty]
        public string PaymentStatus { get; set; } = "Unpaid";
        [FirestoreProperty]
        public DateOnly InvoiceDate { get; set; }
    }
}
