using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing quotation items.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting quotation item
    /// records stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class QuotationItemController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="QuotationItemController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public QuotationItemController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all quotation items.
        /// </summary>
        /// <remarks>
        /// Returns every quotation item stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of quotation items.</response>
        // GET: api/<QuotationItemController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<QuotationItem> list = await _store.Get<QuotationItem>(_col.QuotationItem);

            return Ok(list);
        }

        /// <summary>
        /// Retrieves a quotation item by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the quotation item.</param>
        /// <response code="200">The requested quotation item was found.</response>
        /// <response code="404">No quotation item exists with the supplied identifier.</response>
        // GET api/<QuotationItemController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<QuotationItem>(_col.QuotationItem, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new quotation item.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new quotation item.
        /// The referenced quotation and product must already exist.
        /// </remarks>
        /// <param name="entity">The quotation item to create.</param>
        /// <response code="201">The quotation item was successfully created.</response>
        /// <response code="404">The referenced quotation or product could not be found.</response>
        /// <response code="400">The supplied quotation item data is invalid.</response>
        // POST api/<QuotationItemController>
        [HttpPost]
        public async Task<IActionResult> Post(QuotationItem entity)
        {
            // Get Foreigns
            // Quotation
            var order = await _store.Get<Quotation>(_col.Quotation, entity.QuotationId);

            if (order == null)
                return NotFound("Quotation Not Found");

            // Product
            var product = await _store.Get<Product>(_col.Product, entity.ProductId);

            if (product == null)
                return NotFound("Product Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<QuotationItem>(_col.QuotationItem, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing quotation item.
        /// </summary>
        /// <remarks>
        /// Replaces the existing quotation item record with the supplied data.
        /// The referenced quotation and product must already exist.
        /// </remarks>
        /// <param name="id">The unique identifier of the quotation item.</param>
        /// <param name="entity">The updated quotation item information.</param>
        /// <response code="200">The quotation item was successfully updated.</response>
        /// <response code="404">
        /// The quotation item, referenced quotation, or referenced product could not be found.
        /// </response>
        /// <response code="400">The supplied quotation item data is invalid.</response>
        // PUT api/<QuotationItemController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, QuotationItem entity)
        {
            // Get Foreigns
            // Quotation
            var order = await _store.Get<Quotation>(_col.Quotation, entity.QuotationId);

            if (order == null)
                return NotFound("Quotation Not Found");

            // Product
            var product = await _store.Get<Product>(_col.Product, entity.ProductId);

            if (product == null)
                return NotFound("Product Not Found");

            var snapshot = await _store.Get<QuotationItem>(_col.QuotationItem, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<QuotationItem>(_col.QuotationItem, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a quotation item.
        /// </summary>
        /// <param name="id">The unique identifier of the quotation item to delete.</param>
        /// <response code="204">The quotation item was successfully deleted.</response>
        /// <response code="404">No quotation item exists with the supplied identifier.</response>
        // DELETE api/<QuotationItemController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<QuotationItem>(_col.QuotationItem, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.QuotationItem, id);

            return NoContent();
        }
    }
}
