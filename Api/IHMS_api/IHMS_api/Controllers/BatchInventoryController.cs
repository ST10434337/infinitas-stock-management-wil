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
    /// Provides endpoints for managing batch inventory records.
    /// </summary>
    /// <remarks>
    /// Supports creating, retrieving, updating, and deleting inventory records
    /// that associate product batches with warehouses.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class BatchInventoryController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="BatchInventoryController"/> class.
        /// </summary>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public BatchInventoryController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        /// <summary>
        /// Retrieves all batch inventory records.
        /// </summary>
        /// <remarks>
        /// Returns every batch inventory record stored in Firestore.
        /// </remarks>
        /// <response code="200">Returns the list of batch inventory records.</response>
        // GET: api/<BatchInventoryController>
        [HttpGet]
        public async Task<IActionResult> GetAsync()
        {
            List<BatchInventory> docs = await _store.Get<BatchInventory>(_col.BatchInventory);

            return Ok(docs);
        }

        /// <summary>
        /// Retrieves a batch inventory record by its unique identifier.
        /// </summary>
        /// <param name="id">The unique identifier of the batch inventory record.</param>
        /// <response code="200">The requested batch inventory record was found.</response>
        /// <response code="404">No batch inventory record exists with the supplied identifier.</response>
        // GET api/<BatchInventoryController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<BatchInventory>(_col.BatchInventory,id);

            if (snapshot == null) 
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates a new batch inventory record.
        /// </summary>
        /// <remarks>
        /// A unique identifier is automatically generated for the new record.
        /// The referenced product batch and warehouse must already exist.
        /// </remarks>
        /// <param name="entity">The batch inventory record to create.</param>
        /// <response code="201">The batch inventory record was successfully created.</response>
        /// <response code="404">The specified product batch or warehouse could not be found.</response>
        /// <response code="400">The supplied batch inventory data is invalid.</response>
        // POST api/<BatchInventoryController>
        [HttpPost]
        public async Task<IActionResult> Post(BatchInventory entity)
        {
            // Find Foreigns 
            // Batch
            var batch = await _store.Get<ProductBatch>(_col.Batch,entity.BatchId);

            if (batch == null)
                return NotFound("Batch Not Found");
            // Warehouse
            var warehouse = await _store.Get<Warehouse>(_col.Warehouse,entity.WarehouseId);

            if (warehouse == null)
                return NotFound("Warehouse Not Found");

            entity.Id = Guid.NewGuid().ToString();


            await _store.Post<BatchInventory>(_col.BatchInventory,entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        /// <summary>
        /// Updates an existing batch inventory record.
        /// </summary>
        /// <remarks>
        /// Replaces the existing batch inventory record with the supplied data.
        /// The referenced product batch and warehouse must already exist.
        /// </remarks>
        /// <param name="id">The unique identifier of the batch inventory record.</param>
        /// <param name="entity">The updated batch inventory information.</param>
        /// <response code="200">The batch inventory record was successfully updated.</response>
        /// <response code="404">
        /// The batch inventory record, referenced product batch, or referenced warehouse could not be found.
        /// </response>
        /// <response code="400">The supplied batch inventory data is invalid.</response>
        // PUT api/<BatchInventoryController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, BatchInventory entity)
        {

            // Find Foreigns 
            // Batch
            var batch = await _store.Get<ProductBatch>(_col.Batch, entity.BatchId);

            if (batch == null)
                return NotFound("Batch Not Found");
            // Warehouse
            var warehouse = await _store.Get<Warehouse>(_col.Warehouse, entity.WarehouseId);

            if (warehouse == null)
                return NotFound("Warehouse Not Found");
                        
            var snapshot = await _store.Get<BatchInventory>(_col.BatchInventory,id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<BatchInventory>(_col.BatchInventory,entity);

            return Ok(entity);
        }

        /// <summary>
        /// Deletes a batch inventory record.
        /// </summary>
        /// <param name="id">The unique identifier of the batch inventory record to delete.</param>
        /// <response code="204">The batch inventory record was successfully deleted.</response>
        /// <response code="404">No batch inventory record exists with the supplied identifier.</response>
        // DELETE api/<BatchInventoryController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<BatchInventory>(_col.BatchInventory,id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.BatchInventory,id);

            return NoContent();
        }
    }
}
