using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using static Grpc.Core.Metadata;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing manufacturers stored in Firestore.
    /// </summary>
    /// <remarks>
    /// Allows clients to create, retrieve, update, and delete records.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class ManufacturerController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;
        /// <summary>
        /// Initializes a new instance of the controller
        /// </summary>
        /// <param name="firestore">The Firestore database.</param>
        /// <param name="col">Application collection configuration.</param>

        public ManufacturerController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// List Manufacturers.
        /// </summary>
        /// <returns>A collection of all roles.</returns>
        /// <response code="200">Returns the list of roles.</response>
        // GET: api/<ManufacturerController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {            
            List<Manufacturer> list = await _store.Get<Manufacturer>(_col.Manufacturer);

            return Ok(list);
        }

        /// <summary>
        /// Get Manufacturer.
        /// </summary>
        /// <param name="id">The unique ID of the role.</param>
        /// <returns>The requested role.</returns>
        /// <response code="200">The Manufacturer was found.</response>
        /// <response code="404">No Manufacturer exists with the supplied ID.</response>
        // GET api/<ManufacturerController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Manufacturer>(_col.Manufacturer, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates role.
        /// </summary>
        /// <param name="entity">The Manufacturer to create.</param>
        /// <returns>The newly created role.</returns>
        /// <remarks>
        /// A new GUID is automatically generated for the role's ID.
        /// </remarks>
        /// <response code="201">The Manufacturer was successfully created.</response>
        /// <response code="400">The supplied Manufacturer data is invalid.</response>
        // POST api/<ManufacturerController>
        [HttpPost]
        public async Task<IActionResult> Post(Manufacturer entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Manufacturer>(_col.Manufacturer, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates Manufacturer.
        /// </summary>
        /// <param name="id">The ID of the Manufacturer to update.</param>
        /// <param name="entity">The updated Manufacturer information.</param>
        /// <returns>The updated Manufacturer.</returns>
        /// <remarks>
        /// The supplied ID must match an existing Manufacturer. The existing document is replaced with the supplied data.
        /// </remarks>
        /// <response code="201">The Manufacturer was successfully updated.</response>
        /// <response code="404">No Manufacturer exists with the supplied ID.</response>
        // PUT api/<ManufacturerController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Manufacturer entity)
        {
            var snapshot = await _store.Get<Manufacturer>(_col.Manufacturer,id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Manufacturer>(_col.Manufacturer,entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }
        /// <summary>
        /// Delete Manufacturer.
        /// </summary>
        /// <param name="id">The ID of the Manufacturer to delete.</param>
        /// <returns>No content.</returns>
        /// <response code="204">The Manufacturer was successfully deleted.</response>
        /// <response code="404">No Manufacturer exists with the supplied ID.</response>

        // DELETE api/<ManufacturerController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Manufacturer>(_col.Manufacturer, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Manufacturer,id);
            return NoContent();
        }
    }
}
