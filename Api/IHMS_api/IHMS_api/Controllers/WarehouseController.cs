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
    public class WarehouseController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;

        private readonly string _collection = "warehouses";


        public WarehouseController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
        }

        // GET: api/<WarehouseController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            QuerySnapshot snapshot = await _firestore
                .Collection(_col.Warehouse)
                .GetSnapshotAsync();

            List<Warehouse> warehouses = snapshot.Documents
                .Select(x => x.ConvertTo<Warehouse>())
                .ToList();

            return Ok(warehouses);
        }

        // GET api/<WarehouseController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _firestore
                .Collection(_collection)
                .Document(id)
                .GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            return Ok(snapshot.ConvertTo<Warehouse>());
        }

        // POST api/<WarehouseController>
        [HttpPost]
        public async Task<IActionResult> Post(Warehouse warehouse)
        {
            warehouse.Id = Guid.NewGuid().ToString();

            await _firestore
                .Collection(_col.Warehouse)
                .Document(warehouse.Id)
                .SetAsync(warehouse);

            return CreatedAtAction(nameof(Get),
                new { id = warehouse.Id },
                warehouse);
        }

        // PUT api/<WarehouseController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Warehouse warehouse)
        {
            var doc = _firestore
                .Collection(_collection)
                .Document(id);

            var snapshot = await doc.GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            warehouse.Id = id;

            await doc.SetAsync(warehouse);

            return CreatedAtAction(nameof(Get),
                new { id = warehouse.Id },
                warehouse);
        }

        // DELETE api/<WarehouseController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var doc = _firestore
                .Collection(_collection)
                .Document(id);

            var snapshot = await doc.GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            await doc.DeleteAsync();

            return NoContent();
        }
    }
}
