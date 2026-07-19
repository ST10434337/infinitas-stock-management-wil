using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a product managed by the inventory system.
    /// </summary>
    /// <remarks>
    /// A product stores manufacturer information, inventory levels,
    /// pricing, and product identification details.
    /// </remarks>
    [FirestoreData]
    public class Product : IEntity
    {
        /// <summary>
        /// Unique identifier of the product record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime

        /// <summary>
        /// Unique identifier of the associated manufacturer.
        /// </summary>
        [FirestoreProperty]
        public string ManufacturerId { get; set; } = string.Empty; // Foreign

        /// <summary>
        /// Name of the product.
        /// </summary>
        [FirestoreProperty]
        public string ProductName { get; set; } = string.Empty;

        /// <summary>
        /// Serial number of the product.
        /// </summary>
        [FirestoreProperty]
        public string SerialNumber { get; set; } = string.Empty;

        /// <summary>
        /// NAPPI code assigned to the product.
        /// </summary>
        [FirestoreProperty]
        public string NAPPI { get; set; } = string.Empty;

        /// <summary>
        /// Category of the product.
        /// </summary>
        [FirestoreProperty]
        public string Category { get; set; } = string.Empty;

        /// <summary>
        /// Desired quantity to keep in stock.
        /// </summary>
        [FirestoreProperty]
        public decimal DesiredShelfQuantity { get; set; } = 0;

        /// <summary>
        /// Current quantity available in stock.
        /// </summary>
        [FirestoreProperty]
        public decimal QuantityOnHand { get; set; } = 0;

        /// <summary>
        /// Purchase price of the product.
        /// </summary>
        [FirestoreProperty]
        public decimal PurchasePrice { get; set; } = 0;

        /// <summary>
        /// Exchange rate used when the product was purchased.
        /// </summary>
        [FirestoreProperty]
        public decimal ExchangeRateAtPurchase { get; set; } = 0;

        /// <summary>
        /// Currency used for the purchase price.
        /// </summary>
        [FirestoreProperty]
        public string Currency { get; set; } = string.Empty;
    }
}
