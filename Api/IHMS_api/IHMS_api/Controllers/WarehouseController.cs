using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using static Grpc.Core.Metadata;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing warehouses.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting warehouse records
    /// stored in Firestore.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class WarehouseController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="WarehouseController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public WarehouseController(FirestoreDb firestore,  IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all warehouses.
        /// </summary>
        /// <remarks>
        /// Returns every warehouse stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of warehouses.</response>
        // GET: api/<WarehouseController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Warehouse> warehouses = await _store.Get<Warehouse>(_col.Warehouse);

            return Ok(warehouses);
        }

        /// <summary>
        /// Retrieves a warehouse by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the warehouse.</param>
        /// <response code="200">The requested warehouse was found.</response>
        /// <response code="404">No warehouse exists with the supplied identifier.</response>
        // GET api/<WarehouseController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Warehouse>(_col.Warehouse, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new warehouse.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new warehouse.
        /// </remarks>
        /// <param name="entity">The warehouse to create.</param>
        /// <response code="201">The warehouse was successfully created.</response>
        /// <response code="400">The supplied warehouse data is invalid.</response>
        // POST api/<WarehouseController>
        [HttpPost]
        public async Task<IActionResult> Post(Warehouse entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Warehouse>(_col.Warehouse,entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing warehouse.
        /// </summary>
        /// <remarks>
        /// Replaces the existing warehouse record with the supplied data.
        /// The supplied identifier must reference an existing warehouse.
        /// </remarks>
        /// <param name="id">The unique identifier of the warehouse.</param>
        /// <param name="entity">The updated warehouse information.</param>
        /// <response code="200">The warehouse was successfully updated.</response>
        /// <response code="404">No warehouse exists with the supplied identifier.</response>
        /// <response code="400">The supplied warehouse data is invalid.</response>
        // PUT api/<WarehouseController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Warehouse entity)
        {
            var snapshot = await _store.Get<Warehouse>(_col.Warehouse,id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Warehouse>(_col.Warehouse,entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a warehouse.
        /// </summary>
        /// <param name="id">The unique identifier of the warehouse to delete.</param>
        /// <response code="204">The warehouse was successfully deleted.</response>
        /// <response code="404">No warehouse exists with the supplied identifier.</response>
        // DELETE api/<WarehouseController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Warehouse>(_col.Warehouse,id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Warehouse,id);

            return NoContent();
        }
    }
}
