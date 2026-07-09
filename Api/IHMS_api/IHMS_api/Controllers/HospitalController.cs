using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class HospitalController : ControllerBase
    {

        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public HospitalController(FirestoreDb firestore, Collections col)
        {
            _firestore = firestore;
            _col = col;
            _store = new FirestoreService(_firestore);
        }

        // GET: api/<HospitalController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var snapshot = await _firestore
                .Collection(_col.Hospital)
                .GetSnapshotAsync();
            List<Hospital> hospitals = snapshot.Documents
                .Select(x => x.ConvertTo<Hospital>())
                .ToList();

            return Ok(hospitals);
        }

        // GET api/<HospitalController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _firestore
                .Collection(_col.Hospital)
                .Document(id)
                .GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<HospitalController>
        [HttpPost]
        public async Task<IActionResult> Post(Hospital entity)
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

        // PUT api/<HospitalController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Hospital entity)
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

        // DELETE api/<HospitalController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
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
