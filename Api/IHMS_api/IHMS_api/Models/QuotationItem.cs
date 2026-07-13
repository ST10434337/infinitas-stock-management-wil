using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class QuotationItem : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();     // Prime
        [FirestoreProperty]
        public string QuatationId { get ; set; } = string.Empty;    // Foreign
        [FirestoreProperty]
        public string ProductId { get; set; } = string.Empty;       // Foreign
        [FirestoreProperty]
        public int Quantity { get; set; } =0;
        [FirestoreProperty]
        public decimal QoutedPrice { get; set; } = 0;
    }
}
