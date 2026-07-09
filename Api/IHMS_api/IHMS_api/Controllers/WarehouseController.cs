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
    public class WarehouseController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;



        public WarehouseController(FirestoreDb firestore,  IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        // GET: api/<WarehouseController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Warehouse> warehouses = await _store.Get<Warehouse>(_col.Warehouse);

            return Ok(warehouses);
        }

        // GET api/<WarehouseController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Warehouse>(_col.Warehouse, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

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

        // PUT api/<WarehouseController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Warehouse entity)
        {
            var snapshot = await _store.Get<Warehouse>(_col.Warehouse,id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Warehouse>(_col.Warehouse,entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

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
