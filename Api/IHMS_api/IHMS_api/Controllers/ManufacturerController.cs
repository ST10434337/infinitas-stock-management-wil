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
    [Route("api/[controller]")]
    [ApiController]
    public class ManufacturerController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public ManufacturerController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        // GET: api/<ManufacturerController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {            
            List<Manufacturer> list = await _store.Get<Manufacturer>(_col.Manufacturer);

            return Ok(list);
        }

        // GET api/<ManufacturerController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Manufacturer>(_col.Manufacturer, id);

            if (!snapshot.Exists)
                return NotFound();

            return Ok(snapshot);
        }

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

        // PUT api/<ManufacturerController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Manufacturer entity)
        {
            var snapshot = await _store.Get<Manufacturer>(_col.Manufacturer,id);

            if (!snapshot.Exists)
                return NotFound();

            entity.Id = id;

            await _store.Put<Manufacturer>(_col.Manufacturer,entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<ManufacturerController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Manufacturer>(_col.Manufacturer, id);

            if (!snapshot.Exists)
                return NotFound();

            await _store.Delete(_col.Manufacturer,id);
            return NoContent();
        }
    }
}
