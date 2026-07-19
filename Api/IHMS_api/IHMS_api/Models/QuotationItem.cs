using Google.Cloud.Firestore;

namespace IHMS_api.Models
{
    /// <summary>
    /// Represents a line item within a quotation.
    /// </summary>
    /// <remarks>
    /// A quotation item links a quotation to a product and records
    /// the requested quantity and quoted price.
    /// </remarks>
    [FirestoreData]
    public class QuotationItem : IEntity
    {
        /// <summary>
        /// Unique identifier of the quotation item record.
        /// </summary>
        [FirestoreProperty]
        public string Id { get; set; } = new Guid().ToString(); // Prime

        /// <summary>
        /// Unique identifier of the associated quotation.
        /// </summary>
        [FirestoreProperty]
        public string QuotationId { get; set; } = string.Empty; // Foreign

        /// <summary>
        /// Unique identifier of the associated product.
        /// </summary>
        [FirestoreProperty]
        public string ProductId { get; set; } = string.Empty; // Foreign

        /// <summary>
        /// Quantity of the product included in the quotation.
        /// </summary>
        [FirestoreProperty]
        public int Quantity { get; set; } = 0;

        /// <summary>
        /// Quoted price of the product.
        /// </summary>
        [FirestoreProperty]
        public decimal QuotedPrice { get; set; } = 0;
    }
}
