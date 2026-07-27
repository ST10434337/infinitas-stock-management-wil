using System.ComponentModel.DataAnnotations;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a manufacturer that supplies products.
    /// </summary>
    /// <remarks>
    /// A manufacturer stores company information, including its name,
    /// country of operation, and contact details.
    /// </remarks>
    public class Manufacturer : BaseEntity
    {
        /// <summary>
        /// Name of the manufacturer.
        /// </summary>
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Country where the manufacturer is located.
        /// </summary>
        [MaxLength(100)]
        public string? Country { get; set; }

        /// <summary>
        /// Contact email of the manufacturer.
        /// </summary>
        [EmailAddress]
        [MaxLength(255)]
        public string? Email { get; set; }

        /// <summary>
        /// Contact phone number of the manufacturer.
        /// </summary>
        [Phone]
        [MaxLength(50)]
        public string? Phone { get; set; }
    }
}