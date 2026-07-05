using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    [FirestoreData]
    public class User
    {
        [FirestoreProperty]
        public string Uid { get; set; } = string.Empty;     // Prime
        [FirestoreProperty]
        public string Email { get; set; } = string.Empty;
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;
        [FirestoreProperty]
        public string RoleId { get; set; } = "standard";    // Foreign
        [FirestoreProperty]
        public string Status { get; set; } = "Inactive";
    }

    
}
