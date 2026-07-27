using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a product managed by the inventory system.
    /// </summary>
    /// <remarks>
    /// A product defines a sellable item. Pricing, inventory and batches
    /// are tracked separately.
    /// </remarks>
    public class Product : BaseEntity
    {
        /// <summary>
        /// Foreign key to the manufacturer.
        /// </summary>
        public Guid ManufacturerId { get; set; }

        /// <summary>
        /// Manufacturer of the product.
        /// </summary>
        [ForeignKey(nameof(ManufacturerId))]
        public Manufacturer Manufacturer { get; set; } = null!;

        /// <summary>
        /// Stock keeping unit.
        /// </summary>
        [Required]
        [MaxLength(100)]
        public string SKU { get; set; } = string.Empty;

        /// <summary>
        /// NAPPI code assigned to the product.
        /// </summary>
        [MaxLength(50)]
        public string? NappiCode { get; set; }

        /// <summary>
        /// Product name.
        /// </summary>
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Product description.
        /// </summary>
        [MaxLength(1000)]
        public string? Description { get; set; }

        /// <summary>
        /// Unit of measure (e.g. Each, Box, Pack).
        /// </summary>
        [MaxLength(50)]
        public string? Unit { get; set; }

        /// <summary>
        /// Minimum stock level before replenishment is required.
        /// </summary>
        public int? MinimumStock { get; set; }

        /// <summary>
        /// Indicates whether the product is active.
        /// </summary>
        public bool Active { get; set; } = true;
    }
}