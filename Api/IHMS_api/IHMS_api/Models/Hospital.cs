using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a hospital that purchases or receives products.
    /// </summary>
    /// <remarks>
    /// A hospital stores its contact information and is referenced by
    /// quotations, sales orders, and other business records.
    /// </remarks>
    [FirestoreData]
    public class Hospital: IEntity
    {
        /// <summary>
        /// Unique identifier of the hospital record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString();     // Prime
        /// <summary>
        /// Name of the hospital.
        /// </summary>
        [FirestoreProperty]
        public string Name { get; set; } = string.Empty;
        /// <summary>
        /// Physical address of the hospital.
        /// </summary>
        [FirestoreProperty]
        public string Address { get; set; } = string.Empty;
        /// <summary>
        /// Name of the primary contact person.
        /// </summary>
        [FirestoreProperty]
        public string ContactPerson {  get; set; } = string.Empty;
        /// <summary>
        /// Contact details for the hospital.
        /// </summary>
        [FirestoreProperty]
        public string ContactDetails { get; set; } = string.Empty;
    }
}
