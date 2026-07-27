using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a stock movement for a product batch.
    /// </summary>
    /// <remarks>
    /// A stock movement records inventory changes such as receiving,
    /// shipping, adjustments, returns and expiry.
    /// </remarks>
    public class StockMovement : BaseEntity
    {
        /// <summary>
        /// Product batch being moved.
        /// </summary>
        public Guid BatchId { get; set; }

        [ForeignKey(nameof(BatchId))]
        public ProductBatch Batch { get; set; } = null!;

        /// <summary>
        /// Inventory location affected by the movement.
        /// </summary>
        public Guid? LocationId { get; set; }

        [ForeignKey(nameof(LocationId))]
        public InventoryLocation? Location { get; set; }

        /// <summary>
        /// User responsible for the movement.
        /// </summary>
        public string UserId { get; set; } = string.Empty;

        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;

        /// <summary>
        /// Type of inventory movement.
        /// </summary>
        public MovementType MovementType { get; set; }

        /// <summary>
        /// Quantity affected.
        /// </summary>
        public int Quantity { get; set; }

        /// <summary>
        /// Optional notes describing the movement.
        /// </summary>
        [MaxLength(1000)]
        public string? Notes { get; set; }
    }
}