using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class ProductMovement: IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime
        [FirestoreProperty]
        public string BatchId { get; set; } = string.Empty;     // Foreign
        [FirestoreProperty]
        public string From { get; set; } = string.Empty;
        [FirestoreProperty]
        public string To { get; set; } = string.Empty;
        [FirestoreProperty]
        public DateOnly MovementDate { get; set; }
        [FirestoreProperty]
        public string Status {  get; set; } = string.Empty;
    }
}
