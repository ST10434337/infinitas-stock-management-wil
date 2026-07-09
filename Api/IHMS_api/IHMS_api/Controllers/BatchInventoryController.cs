using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using static Grpc.Core.Metadata;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BatchInventoryController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public BatchInventoryController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        // GET: api/<BatchInventoryController>
        [HttpGet]
        public async Task<IActionResult> GetAsync()
        {
            List<BatchInventory> docs = await _store.Get<BatchInventory>(_col.BatchInventory);

            return Ok(docs);
        }

        // GET api/<BatchInventoryController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<BatchInventory>(_col.BatchInventory,id);

            if (snapshot == null) 
                return NotFound();

            return Ok(snapshot);
        }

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

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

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
