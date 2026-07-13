using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class Quotation : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();     // Prime
        [FirestoreProperty]
        public string Hospital { get; set; } = string.Empty;       // Foreign
        [FirestoreProperty]
        public DateOnly DateCreated { get; set; }
        [FirestoreProperty]
        public string Status { get; set; } = "Not Supplied";
    }
}
