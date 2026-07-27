using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a quotation prepared for a hospital.
    /// </summary>
    public class Quote : BaseEntity
    {
        /// <summary>
        /// Hospital receiving the quotation.
        /// </summary>
        public Guid HospitalId { get; set; }

        [ForeignKey(nameof(HospitalId))]
        public Hospital Hospital { get; set; } = null!;

        /// <summary>
        /// User who created the quotation.
        /// </summary>
        public string CreatedById { get; set; } = string.Empty;

        [ForeignKey(nameof(CreatedById))]
        public User CreatedBy { get; set; } = null!;

        /// <summary>
        /// Current quotation status.
        /// </summary>
        public QuoteStatus Status { get; set; } = QuoteStatus.DRAFT;

        /// <summary>
        /// Total before tax.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal Subtotal { get; set; }

        /// <summary>
        /// Tax amount.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal Tax { get; set; }

        /// <summary>
        /// Total including tax.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal Total { get; set; }
    }
}