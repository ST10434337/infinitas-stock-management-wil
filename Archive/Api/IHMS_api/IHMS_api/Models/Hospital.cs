using System.ComponentModel.DataAnnotations;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a hospital that purchases or receives products.
    /// </summary>
    /// <remarks>
    /// A hospital stores its contact information and is referenced by
    /// quotations and orders.
    /// </remarks>
    public class Hospital : BaseEntity
    {
        /// <summary>
        /// Customer code used by the business.
        /// </summary>
        [Required]
        [MaxLength(50)]
        public string CustomerCode { get; set; } = string.Empty;

        /// <summary>
        /// Name of the hospital.
        /// </summary>
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Physical address of the hospital.
        /// </summary>
        [MaxLength(500)]
        public string? Address { get; set; }

        /// <summary>
        /// Contact phone number.
        /// </summary>
        [Phone]
        [MaxLength(50)]
        public string? Phone { get; set; }

        /// <summary>
        /// Contact email address.
        /// </summary>
        [EmailAddress]
        [MaxLength(255)]
        public string? Email { get; set; }
    }
}