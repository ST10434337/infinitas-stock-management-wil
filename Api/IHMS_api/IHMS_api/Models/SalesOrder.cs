using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class SalesOrder : IEntity
    {
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime
        [FirestoreProperty] 
        public string HospitalId { get; set; } = string.Empty;  // Foreign
        [FirestoreProperty] 
        public string SalesRepId { get; set; } = string.Empty;  // Foreign
        [FirestoreProperty]
        public DateOnly OrderDate { get; set; }
        [FirestoreProperty] 
        public string Status { get; set; } = string.Empty;
        [FirestoreProperty] 
        public decimal TotalAmount { get; set; } = 0;
    }
}
