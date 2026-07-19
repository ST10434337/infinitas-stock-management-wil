using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a warehouse where products are stored.
    /// </summary>
    /// <remarks>
    /// A warehouse stores inventory and provides information about
    /// its name and physical location.
    /// </remarks>
    [FirestoreData]
    public class Warehouse : IEntity
    {
        /// <summary>
        /// Unique identifier of the warehouse record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = string.Empty; // Prime

        /// <summary>
        /// Name of the warehouse.
        /// </summary>
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Physical location of the warehouse.
        /// </summary>
        [FirestoreProperty]
        public string Location { get; set; } = string.Empty;
    }
}
