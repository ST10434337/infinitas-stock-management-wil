using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a received batch of a product.
    /// </summary>
    /// <remarks>
    /// A product batch stores supplier, costing and expiry information for a
    /// specific shipment of a product.
    /// </remarks>
    public class ProductBatch : BaseEntity
    {
        /// <summary>
        /// Foreign key to the product.
        /// </summary>
        public Guid ProductId { get; set; }

        [ForeignKey(nameof(ProductId))]
        public Product Product { get; set; } = null!;

        /// <summary>
        /// Foreign key to the supplier.
        /// </summary>
        public Guid SupplierId { get; set; }

        [ForeignKey(nameof(SupplierId))]
        public Supplier Supplier { get; set; } = null!;

        /// <summary>
        /// Exchange rate used for this purchase (optional).
        /// </summary>
        public Guid? ExchangeRateId { get; set; }

        [ForeignKey(nameof(ExchangeRateId))]
        public ExchangeRate? ExchangeRate { get; set; }

        /// <summary>
        /// Supplier batch number.
        /// </summary>
        [Required]
        [MaxLength(100)]
        public string BatchNumber { get; set; } = string.Empty;

        /// <summary>
        /// Current batch status.
        /// </summary>
        public BatchStatus Status { get; set; }

        public DateOnly? ManufactureDate { get; set; }

        public DateOnly? ExpiryDate { get; set; }

        /// <summary>
        /// Quantity received from the supplier.
        /// </summary>
        public int QuantityReceived { get; set; }

        /// <summary>
        /// Purchase price per unit.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal PurchasePrice { get; set; }

        /// <summary>
        /// Shipping cost allocated to this batch.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal? CourierCost { get; set; }

        /// <summary>
        /// Banking fees allocated to this batch.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal? BankFee { get; set; }

        /// <summary>
        /// Total landed cost per unit.
        /// </summary>
        [Column(TypeName = "numeric")]
        public decimal? LandedCost { get; set; }

        /// <summary>
        /// Date the batch was received.
        /// </summary>
        public DateOnly ReceivedDate { get; set; }
    }
}