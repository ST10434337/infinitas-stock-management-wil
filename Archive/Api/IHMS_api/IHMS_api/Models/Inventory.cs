using System.ComponentModel.DataAnnotations.Schema;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents the quantity of a product batch stored at an inventory location.
    /// </summary>
    public class Inventory
    {
        /// <summary>
        /// Foreign key to the product batch.
        /// </summary>
        public Guid BatchId { get; set; }

        /// <summary>
        /// The associated product batch.
        /// </summary>
        [ForeignKey(nameof(BatchId))]
        public ProductBatch Batch { get; set; } = null!;

        /// <summary>
        /// Foreign key to the inventory location.
        /// </summary>
        public Guid LocationId { get; set; }

        /// <summary>
        /// The associated inventory location.
        /// </summary>
        [ForeignKey(nameof(LocationId))]
        public InventoryLocation Location { get; set; } = null!;

        /// <summary>
        /// Quantity currently stored at the location.
        /// </summary>
        public int Quantity { get; set; }
    }
}