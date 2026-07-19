using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing quotations.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting quotation records
    /// stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class QuotationController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="QuotationController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public QuotationController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all quotations.
        /// </summary>
        /// <remarks>
        /// Returns every quotation stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of quotations.</response>
        // GET: api/<QuotationController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Quotation> list = await _store.Get<Quotation>(_col.Quotation);

            return Ok(list);
        }

        /// <summary>
        /// Retrieves a quotation by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the quotation.</param>
        /// <response code="200">The requested quotation was found.</response>
        /// <response code="404">No quotation exists with the supplied identifier.</response>
        // GET api/<QuotationController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Quotation>(_col.Quotation, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new quotation.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new quotation.
        /// The referenced hospital must already exist.
        /// </remarks>
        /// <param name="entity">The quotation to create.</param>
        /// <response code="201">The quotation was successfully created.</response>
        /// <response code="404">The referenced hospital could not be found.</response>
        /// <response code="400">The supplied quotation data is invalid.</response>
        // POST api/<QuotationController>
        [HttpPost]
        public async Task<IActionResult> Post(Quotation entity)
        {
            // Get Foreigns
            // Hospital
            var order = await _store.Get<Hospital>(_col.Hospital, entity.HospitalId);

            if (order == null)
                return NotFound("Hospital Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Quotation>(_col.Quotation, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing quotation.
        /// </summary>
        /// <remarks>
        /// Replaces the existing quotation record with the supplied data.
        /// The referenced hospital must already exist.
        /// </remarks>
        /// <param name="id">The unique identifier of the quotation.</param>
        /// <param name="entity">The updated quotation information.</param>
        /// <response code="200">The quotation was successfully updated.</response>
        /// <response code="404">
        /// The quotation or referenced hospital could not be found.
        /// </response>
        /// <response code="400">The supplied quotation data is invalid.</response>
        // PUT api/<QuotationController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Quotation entity)
        {
            // Get Foreigns
            // Hospital
            var order = await _store.Get<Hospital>(_col.Hospital, entity.HospitalId);

            if (order == null)
                return NotFound("Hospital Not Found");

            var snapshot = await _store.Get<Quotation>(_col.Quotation, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Quotation>(_col.Quotation, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a quotation.
        /// </summary>
        /// <param name="id">The unique identifier of the quotation to delete.</param>
        /// <response code="204">The quotation was successfully deleted.</response>
        /// <response code="404">No quotation exists with the supplied identifier.</response>
        // DELETE api/<QuotationController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Quotation>(_col.Quotation, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Quotation, id);

            return NoContent();
        }
    }
}
