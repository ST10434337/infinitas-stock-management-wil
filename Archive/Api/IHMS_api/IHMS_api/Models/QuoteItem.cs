using System.ComponentModel.DataAnnotations.Schema;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a line item within a quotation.
    /// </summary>
    public class QuoteItem : BaseEntity
    {
        /// <summary>
        /// Parent quotation.
        /// </summary>
        public Guid QuoteId { get; set; }

        [ForeignKey(nameof(QuoteId))]
        public Quote Quote { get; set; } = null!;

        /// <summary>
        /// Product being quoted.
        /// </summary>
        public Guid ProductId { get; set; }

        [ForeignKey(nameof(ProductId))]
        public Product Product { get; set; } = null!;

        /// <summary>
        /// Quantity quoted.
        /// </summary>
        public int Quantity { get; set; }

        /// <summary>
        /// Unit price quoted.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal UnitPrice { get; set; }
    }
}