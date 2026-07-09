using Google.Cloud.Firestore;
using IHMS_api.Models;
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

        public BatchInventoryController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
        }

        // GET: api/<BatchInventoryController>
        [HttpGet]
        public async Task<IActionResult> GetAsync()
        {
            QuerySnapshot snapshot = await _firestore
                .Collection(_col.BatchInventory)
                .GetSnapshotAsync();

            List<BatchInventory> docs = snapshot.Documents
                .Select(x => x.ConvertTo<BatchInventory>())
                .ToList();

            return Ok(docs);
        }

        // GET api/<BatchInventoryController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _firestore
                .Collection(_col.BatchInventory)
                .Document(id)
                .GetSnapshotAsync();

            if (!snapshot.Exists) 
                return NotFound();

            return Ok(snapshot.ConvertTo<BatchInventory>());
        }

        // POST api/<BatchInventoryController>
        [HttpPost]
        public async Task<IActionResult> Post(BatchInventory entity)
        {
            // Find Foreigns 
            // Batch
            var batch = await _firestore
                .Collection(_col.Batch)
                .Document(entity.BatchId)
                .GetSnapshotAsync();

            if (!batch.Exists)
                return NotFound("Batch Not Found");
            // Warehouse
            var warehouse = await _firestore
                .Collection(_col.Warehouse)
                .Document(entity.WarehouseId)
                .GetSnapshotAsync();

            if (!warehouse.Exists)
                return NotFound("Warehouse Not Found");


            entity.Id = Guid.NewGuid().ToString();


            await _firestore
                .Collection(_col.BatchInventory)
                .Document(entity.Id)
                .SetAsync(entity);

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
            var batch = await _firestore
                .Collection(_col.Batch)
                .Document(entity.BatchId)
                .GetSnapshotAsync();

            if (!batch.Exists)
                return NotFound("Batch Not Found");
            // Warehouse
            var warehouse = await _firestore
                .Collection(_col.Warehouse)
                .Document(entity.WarehouseId)
                .GetSnapshotAsync();

            if (!warehouse.Exists)
                return NotFound("Warehouse Not Found");

            var doc = _firestore
                .Collection(_col.BatchInventory)
                .Document(id);

            var snapshot = doc.GetSnapshotAsync();

            entity.Id = id;

            await doc.SetAsync(entity);

            return Ok(entity);
        }

        // DELETE api/<BatchInventoryController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var doc = _firestore
                .Collection(_col.BatchInventory)
                .Document(id);

            var snapshot = await doc.GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            await doc.DeleteAsync();

            return NoContent();
        }
    }
}
