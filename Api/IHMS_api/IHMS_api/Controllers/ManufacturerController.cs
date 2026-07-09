using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
using IHMS_api.Models;
using Microsoft.AspNetCore.Mvc;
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

        public ManufacturerController(FirestoreDb firestore,Collections col)
        {
            _firestore = firestore;
            _col = col;
        }

        // GET: api/<ManufacturerController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var snapshot = await _firestore
                .Collection(_col.Manufacturer)
                .GetSnapshotAsync();

            List<Manufacturer> list = snapshot
                .Select(x => x.ConvertTo<Manufacturer>())
                .ToList();

            return Ok(list);
        }

        // GET api/<ManufacturerController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _firestore
                .Collection(_col.Manufacturer)
                .Document(id)
                .GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<ManufacturerController>
        [HttpPost]
        public async Task<IActionResult> Post(Manufacturer entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _firestore
                .Collection(_col.Hospital)
                .Document(entity.Id)
                .SetAsync(entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<ManufacturerController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Manufacturer entity)
        {
            var doc = _firestore
                .Collection(_col.Hospital)
                .Document(id);
            var snapshot = await doc.GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            entity.Id = id;

            await doc.SetAsync(entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<ManufacturerController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var doc = _firestore
                .Collection(_col.Hospital)
                .Document(_col.Hospital);

            var snapshot = await doc.GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            await doc.DeleteAsync();
            return NoContent();
        }
    }
}
