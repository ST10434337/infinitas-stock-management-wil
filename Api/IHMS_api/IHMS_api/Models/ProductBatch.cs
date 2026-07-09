using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class ProductBatch : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();     // Prime
        [FirestoreProperty]
        public string ProductId { get; set; } = string.Empty;       // Foreign
        [FirestoreProperty]
        public string BatchCode { get; set; } = string.Empty;
        [FirestoreProperty]
        public string Barcode { get; set; } = string.Empty;
        [FirestoreProperty]
        public DateOnly ManufactureDate { get; set; }
        [FirestoreProperty]
        public DateOnly ExpiryDate { get; set; }
    }
}
