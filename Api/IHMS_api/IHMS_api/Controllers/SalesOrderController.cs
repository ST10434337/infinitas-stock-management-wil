using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing sales orders.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting sales order
    /// records stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class SalesOrderController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;
        /// <summary>
        /// Initializes a new instance of the <see cref="SalesOrderController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public SalesOrderController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all sales orders.
        /// </summary>
        /// <remarks>
        /// Returns every sales order stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of sales orders.</response>
        // GET: api/<QuotationItemController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<SalesOrder> list = await _store.Get<SalesOrder>(_col.SalesOrder);

            return Ok(list);
        }

        /// <summary>
        /// Retrieves a sales order by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the sales order.</param>
        /// <response code="200">The requested sales order was found.</response>
        /// <response code="404">No sales order exists with the supplied identifier.</response>
        // GET api/<QuotationItemController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<SalesOrder>(_col.SalesOrder, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new sales order.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new sales order.
        /// The referenced hospital and sales representative must already exist.
        /// </remarks>
        /// <param name="entity">The sales order to create.</param>
        /// <response code="201">The sales order was successfully created.</response>
        /// <response code="404">The referenced hospital or sales representative could not be found.</response>
        /// <response code="400">The supplied sales order data is invalid.</response>
        // POST api/<QuotationItemController>
        [HttpPost]
        public async Task<IActionResult> Post(SalesOrder entity)
        {
            // Get Foreigns
            // Hospital
            var hospital = await _store.Get<Hospital>(_col.Hospital, entity.HospitalId);

            if (hospital == null)
                return NotFound("Hospital Not Found");

            // SalesRep
            var rep = await _store.Get<User>(_col.User, entity.SalesRepId);

            if (rep == null)
                return NotFound("SalesRep Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<SalesOrder>(_col.SalesOrder, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing sales order.
        /// </summary>
        /// <remarks>
        /// Replaces the existing sales order record with the supplied data.
        /// The referenced hospital and sales representative must already exist.
        /// </remarks>
        /// <param name="id">The unique identifier of the sales order.</param>
        /// <param name="entity">The updated sales order information.</param>
        /// <response code="200">The sales order was successfully updated.</response>
        /// <response code="404">
        /// The sales order, referenced hospital, or referenced sales representative could not be found.
        /// </response>
        /// <response code="400">The supplied sales order data is invalid.</response>
        // PUT api/<QuotationItemController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, SalesOrder entity)
        {
            // Get Foreigns
            // Hospital
            var hospital = await _store.Get<Hospital>(_col.Hospital, entity.HospitalId);

            if (hospital == null)
                return NotFound("Hospital Not Found");

            // SalesRep
            var rep = await _store.Get<User>(_col.User, entity.SalesRepId);

            if (rep == null)
                return NotFound("SalesRep Not Found");

            var snapshot = await _store.Get<SalesOrder>(_col.SalesOrder, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<SalesOrder>(_col.SalesOrder, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a sales order.
        /// </summary>
        /// <param name="id">The unique identifier of the sales order to delete.</param>
        /// <response code="204">The sales order was successfully deleted.</response>
        /// <response code="404">No sales order exists with the supplied identifier.</response>
        // DELETE api/<QuotationItemController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<SalesOrder>(_col.SalesOrder, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.SalesOrder, id);

            return NoContent();
        }
    }
}
