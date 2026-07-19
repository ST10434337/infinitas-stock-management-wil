using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a manufacturer that supplies products.
    /// </summary>
    /// <remarks>
    /// A manufacturer stores company information, including its name,
    /// country of operation, and contact details.
    /// </remarks>
    [FirestoreData]
    public class Manufacturer : IEntity
    {
        /// <summary>
        /// Unique identifier of the manufacturer record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();     // Prime
        /// <summary>
        /// Name of the manufacturer.
        /// </summary>
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;
        /// <summary>
        /// Country where the manufacturer is located.
        /// </summary>
        [FirestoreProperty]
        public string Country { get; set; } = string.Empty;
        /// <summary>
        /// Contact details of the manufacturer.
        /// </summary>
        [FirestoreProperty]
        public string ContactDetails { get; set; } = string.Empty;
    }
}
