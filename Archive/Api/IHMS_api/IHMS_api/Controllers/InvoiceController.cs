using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing invoices.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting invoice records
    /// stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class InvoiceController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="InvoiceController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public InvoiceController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all invoices.
        /// </summary>
        /// <remarks>
        /// Returns every invoice record stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of invoices.</response>
        // GET: api/<InvoiceController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Invoice> list = await _store.Get<Invoice>(_col.Invoice);

            return Ok(list);
        }

        /// <summary>
        /// Retrieves an invoice by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the invoice.</param>
        /// <response code="200">The requested invoice was found.</response>
        /// <response code="404">No invoice exists with the supplied identifier.</response>
        // GET api/<InvoiceController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Invoice>(_col.Invoice, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new invoice.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new invoice.
        /// The referenced sales order must already exist.
        /// </remarks>
        /// <param name="entity">The invoice to create.</param>
        /// <response code="201">The invoice was successfully created.</response>
        /// <response code="404">The referenced sales order could not be found.</response>
        /// <response code="400">The supplied invoice data is invalid.</response>
        // POST api/<InvoiceController>
        [HttpPost]
        public async Task<IActionResult> Post(Invoice entity)
        {
            // Get Foreigns
            // Sales Order
            var order = await _store.Get<SalesOrder>(_col.SalesOrder, entity.OrderId);

            if (order == null)
                return NotFound("Sales Order Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Invoice>(_col.Invoice, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing invoice.
        /// </summary>
        /// <remarks>
        /// Replaces the existing invoice record with the supplied data.
        /// The referenced sales order must already exist.
        /// </remarks>
        /// <param name="id">The unique identifier of the invoice.</param>
        /// <param name="entity">The updated invoice information.</param>
        /// <response code="200">The invoice was successfully updated.</response>
        /// <response code="404">
        /// The invoice or referenced sales order could not be found.
        /// </response>
        /// <response code="400">The supplied invoice data is invalid.</response>
        // PUT api/<InvoiceController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Invoice entity)
        {
            // Get Foreigns
            // Sales Order
            var order = await _store.Get<SalesOrder>(_col.SalesOrder, entity.OrderId);

            if (order == null)
                return NotFound("Sales Order Not Found");

            var snapshot = await _store.Get<Invoice>(_col.Invoice, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Invoice>(_col.Invoice, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes an invoice.
        /// </summary>
        /// <param name="id">The unique identifier of the invoice to delete.</param>
        /// <response code="204">The invoice was successfully deleted.</response>
        /// <response code="404">No invoice exists with the supplied identifier.</response>
        // DELETE api/<InvoiceController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Invoice>(_col.Invoice, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Invoice, id);

            return NoContent();
        }
    }
}
