using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class Product : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime
        [FirestoreProperty]
        public string ManufacturerId { get; set; } = string.Empty;
        [FirestoreProperty]
        public string ProductName {  get; set; } = string.Empty;
        [FirestoreProperty]
        public string SerialNumber {  get; set; } = string.Empty;
        [FirestoreProperty]
        public string NAPPI { get; set; } = string.Empty;
        [FirestoreProperty]
        public string Catergory { get; set; } = string.Empty;
        [FirestoreProperty]
        public decimal DesiredShelfQuantity { get; set; } = 0;
        [FirestoreProperty]
        public decimal QuantityOnHand { get; set; } = 0;
        [FirestoreProperty]
        public decimal PurchasePrice { get; set; } = 0;
        [FirestoreProperty]
        public decimal ExchangeRateAtPurch { get; set; } = 0;
        [FirestoreProperty]
        public string Currency { get; set; } = string.Empty;
    }
}
