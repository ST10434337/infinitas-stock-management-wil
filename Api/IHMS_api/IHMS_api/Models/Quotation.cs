using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a quotation prepared for a hospital.
    /// </summary>
    /// <remarks>
    /// A quotation records the hospital requesting the quotation,
    /// the date it was created, and its current status.
    /// </remarks>
    [FirestoreData]
    public class Quotation : IEntity
    {
        /// <summary>
        /// Unique identifier of the quotation record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime

        /// <summary>
        /// Unique identifier of the associated hospital.
        /// </summary>
        [FirestoreProperty]
        public string HospitalId { get; set; } = string.Empty; // Foreign

        /// <summary>
        /// Date the quotation was created.
        /// </summary>
        [FirestoreProperty]
        public DateOnly DateCreated { get; set; }

        /// <summary>
        /// Current status of the quotation.
        /// </summary>
        [FirestoreProperty]
        public string Status { get; set; } = "Not Supplied";
    }
}
