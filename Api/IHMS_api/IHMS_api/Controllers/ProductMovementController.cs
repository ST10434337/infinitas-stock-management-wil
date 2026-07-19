using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;


// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing product movement records.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting product movement
    /// records stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class ProductMovementController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="ProductMovementController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public ProductMovementController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(_firestore);
        }

        /// <summary>
        /// Retrieves all product movement records.
        /// </summary>
        /// <remarks>
        /// Returns every product movement record stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of product movement records.</response>
        // GET: api/<ProductMovementController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<ProductMovement> list = await _store.Get<ProductMovement>(_col.Movement);

            return Ok(list);
        }

        /// <summary>
        /// Retrieves a product movement record by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the product movement record.</param>
        /// <response code="200">The requested product movement record was found.</response>
        /// <response code="404">No product movement record exists with the supplied identifier.</response>
        // GET api/<ProductMovementController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<ProductMovement>(_col.Movement, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new product movement record.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new product movement record.
        /// </remarks>
        /// <param name="entity">The product movement record to create.</param>
        /// <response code="201">The product movement record was successfully created.</response>
        /// <response code="400">The supplied product movement data is invalid.</response>
        // POST api/<ProductMovementController>
        [HttpPost]
        public async Task<IActionResult> Post(ProductMovement entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<ProductMovement>(_col.Movement, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing product movement record.
        /// </summary>
        /// <remarks>
        /// Replaces the existing product movement record with the supplied data.
        /// The supplied identifier must reference an existing product movement record.
        /// </remarks>
        /// <param name="id">The unique identifier of the product movement record.</param>
        /// <param name="entity">The updated product movement information.</param>
        /// <response code="200">The product movement record was successfully updated.</response>
        /// <response code="404">No product movement record exists with the supplied identifier.</response>
        /// <response code="400">The supplied product movement data is invalid.</response>
        // PUT api/<ProductMovementController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, ProductMovement entity)
        {
            var snapshot = await _store.Get<ProductMovement>(_col.Movement, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<ProductMovement>(_col.Movement, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a product movement record.
        /// </summary>
        /// <param name="id">The unique identifier of the product movement record to delete.</param>
        /// <response code="204">The product movement record was successfully deleted.</response>
        /// <response code="404">No product movement record exists with the supplied identifier.</response>
        // DELETE api/<ProductMovementController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<ProductMovement>(_col.Movement, id);

            if (snapshot == null)
                return NotFound();
                
            await _store.Delete(_col.Movement, id);
            return NoContent();
        }
    }
}
