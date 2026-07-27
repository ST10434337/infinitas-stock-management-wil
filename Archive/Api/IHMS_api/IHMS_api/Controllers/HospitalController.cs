using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing hospitals.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting hospital records
    /// stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class HospitalController : ControllerBase
    {

        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="HospitalController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public HospitalController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value ;
            _store = new FirestoreService(_firestore);
        }

        /// <summary>
        /// Retrieves all hospitals.
        /// </summary>
        /// <remarks>
        /// Returns every hospital record stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of hospitals.</response>
        // GET: api/<HospitalController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Hospital> hospitals = await _store.Get<Hospital>(_col.Hospital);

            return Ok(hospitals);
        }

        /// <summary>
        /// Retrieves a hospital by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the hospital.</param>
        /// <response code="200">The requested hospital was found.</response>
        /// <response code="404">No hospital exists with the supplied identifier.</response>
        // GET api/<HospitalController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Hospital>(_col.Hospital, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new hospital.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new hospital.
        /// </remarks>
        /// <param name="entity">The hospital to create.</param>
        /// <response code="201">The hospital was successfully created.</response>
        /// <response code="400">The supplied hospital data is invalid.</response>
        // POST api/<HospitalController>
        [HttpPost]
        public async Task<IActionResult> Post(Hospital entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Hospital>(_col.Hospital, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing hospital.
        /// </summary>
        /// <remarks>
        /// Replaces the existing hospital record with the supplied data.
        /// The supplied identifier must reference an existing hospital.
        /// </remarks>
        /// <param name="id">The unique identifier of the hospital.</param>
        /// <param name="entity">The updated hospital information.</param>
        /// <response code="200">The hospital was successfully updated.</response>
        /// <response code="404">No hospital exists with the supplied identifier.</response>
        /// <response code="400">The supplied hospital data is invalid.</response>
        // PUT api/<HospitalController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Hospital entity)
        {
            var snapshot = await _store.Get<Hospital>(_col.Hospital, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Hospital>(_col.Hospital, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a hospital.
        /// </summary>
        /// <param name="id">The unique identifier of the hospital to delete.</param>
        /// <response code="204">The hospital was successfully deleted.</response>
        /// <response code="404">No hospital exists with the supplied identifier.</response>
        // DELETE api/<HospitalController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Hospital>(_col.Hospital, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Hospital, id);
            return NoContent();
        }
    }
}
