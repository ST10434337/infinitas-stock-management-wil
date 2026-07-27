using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing products.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting product records
    /// stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {

        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="ProductsController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public ProductsController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all products.
        /// </summary>
        /// <remarks>
        /// Returns every product stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of products.</response>
        // GET: api/<ProductsController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Product> list = await _store.Get<Product>(_col.Product);

            return Ok(list);
        }

        /// <summary>
        /// Retrieves a product by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the product.</param>
        /// <response code="200">The requested product was found.</response>
        /// <response code="404">No product exists with the supplied identifier.</response>
        // GET api/<ProductsController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Product>(_col.Product, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new product.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new product.
        /// </remarks>
        /// <param name="entity">The product to create.</param>
        /// <response code="201">The product was successfully created.</response>
        /// <response code="400">The supplied product data is invalid.</response>
        // POST api/<ProductsController>
        [HttpPost]
        public async Task<IActionResult> Post(Product entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Product>(_col.Product, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing product.
        /// </summary>
        /// <remarks>
        /// Replaces the existing product record with the supplied data.
        /// The supplied identifier must reference an existing product.
        /// </remarks>
        /// <param name="id">The unique identifier of the product.</param>
        /// <param name="entity">The updated product information.</param>
        /// <response code="200">The product was successfully updated.</response>
        /// <response code="404">No product exists with the supplied identifier.</response>
        /// <response code="400">The supplied product data is invalid.</response>
        // PUT api/<ProductsController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Product entity)
        {
            var snapshot = await _store.Get<Product>(_col.Product,id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Product>(_col.Product, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a product.
        /// </summary>
        /// <param name="id">The unique identifier of the product to delete.</param>
        /// <response code="204">The product was successfully deleted.</response>
        /// <response code="404">No product exists with the supplied identifier.</response>
        // DELETE api/<ProductsController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Product>(_col.Product, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Product, id);

            return NoContent();
        }
    }
}
