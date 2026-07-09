using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class Warehouse : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = string.Empty; // Prime
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;
        [FirestoreProperty]
        public string Location { get; set; } = string.Empty;
    }
}
