using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing product batches.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting product batch
    /// records stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class ProductBatchController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="ProductBatchController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public ProductBatchController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all product batches.
        /// </summary>
        /// <remarks>
        /// Returns every product batch stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of product batches.</response>
        // GET: api/<ProductBatchController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<ProductBatch> list = await _store.Get<ProductBatch>(_col.Batch);

            return Ok(list);
        }

        /// <summary>
        /// Retrieves a product batch by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the product batch.</param>
        /// <response code="200">The requested product batch was found.</response>
        /// <response code="404">No product batch exists with the supplied identifier.</response>
        // GET api/<ProductBatchController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<ProductBatch>(_col.Batch, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new product batch.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new product batch.
        /// The referenced product must already exist.
        /// </remarks>
        /// <param name="entity">The product batch to create.</param>
        /// <response code="201">The product batch was successfully created.</response>
        /// <response code="404">The referenced product could not be found.</response>
        /// <response code="400">The supplied product batch data is invalid.</response>
        // POST api/<ProductBatchController>
        [HttpPost]
        public async Task<IActionResult> Post(ProductBatch entity)
        {
            // Get Foreigns
            // Order
            var order = await _store.Get<Product>(_col.Product, entity.ProductId);

            if (order == null)
                return NotFound("Product Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<ProductBatch>(_col.Batch, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing product batch.
        /// </summary>
        /// <remarks>
        /// Replaces the existing product batch record with the supplied data.
        /// The referenced product must already exist.
        /// </remarks>
        /// <param name="id">The unique identifier of the product batch.</param>
        /// <param name="entity">The updated product batch information.</param>
        /// <response code="200">The product batch was successfully updated.</response>
        /// <response code="404">
        /// The product batch or referenced product could not be found.
        /// </response>
        /// <response code="400">The supplied product batch data is invalid.</response>
        // PUT api/<ProductBatchController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, ProductBatch entity)
        {
            // Get Foreigns
            // Product
            var order = await _store.Get<Product>(_col.Product, entity.ProductId);

            if (order == null)
                return NotFound("Product Not Found");

            var snapshot = await _store.Get<ProductBatch>(_col.Batch, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<ProductBatch>(_col.Batch, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a product batch.
        /// </summary>
        /// <param name="id">The unique identifier of the product batch to delete.</param>
        /// <response code="204">The product batch was successfully deleted.</response>
        /// <response code="404">No product batch exists with the supplied identifier.</response>
        // DELETE api/<ProductBatchController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<ProductBatch>(_col.Batch, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Batch, id);

            return NoContent();
        }
    }
}
