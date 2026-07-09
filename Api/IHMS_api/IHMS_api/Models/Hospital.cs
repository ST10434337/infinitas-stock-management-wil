using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class Hospital: IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();     // Prime
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;
        [FirestoreProperty]
        public string Address { get; set; } = string.Empty;
        [FirestoreProperty]
        public string ContactPerson {  get; set; } = string.Empty;
        [FirestoreProperty]
        public string ContactDetails { get; set; } = string.Empty;
    }
}
