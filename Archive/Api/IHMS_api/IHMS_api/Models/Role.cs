using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a user role within the system.
    /// </summary>
    /// <remarks>
    /// A role defines the permissions or responsibilities assigned
    /// to one or more users.
    /// </remarks>
    [FirestoreData]
    public class Role : IEntity
    {
        /// <summary>
        /// Unique identifier of the role record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = string.Empty; // Prime

        /// <summary>
        /// Name of the role.
        /// </summary>
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;
    }
}
