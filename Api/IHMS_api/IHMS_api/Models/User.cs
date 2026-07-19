using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a user of the inventory management system.
    /// </summary>
    /// <remarks>
    /// A user stores authentication-related information, their assigned role,
    /// and their current account status.
    /// </remarks>
    [FirestoreData]
    public class User : IEntity
    {
        /// <summary>
        /// Unique identifier of the user record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = string.Empty; // Prime

        /// <summary>
        /// Email address of the user.
        /// </summary>
        [FirestoreProperty]
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// Display name of the user.
        /// </summary>
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Unique identifier of the assigned role.
        /// </summary>
        [FirestoreProperty]
        public string RoleId { get; set; } = "standard"; // Foreign

        /// <summary>
        /// Current status of the user account.
        /// </summary>
        [FirestoreProperty]
        public string Status { get; set; } = "Inactive";
    }

}
