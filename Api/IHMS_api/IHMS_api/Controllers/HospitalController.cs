using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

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

        public HospitalController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value ;
            _store = new FirestoreService(_firestore);
        }

        // GET: api/<HospitalController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Hospital> hospitals = await _store.Get<Hospital>(_col.Hospital);

            return Ok(hospitals);
        }

        // GET api/<HospitalController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Hospital>(_col.Hospital, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<HospitalController>
        [HttpPost]
        public async Task<IActionResult> Post(Hospital entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Hospital>(_col.Hospital, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<HospitalController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Hospital entity)
        {
            var snapshot = await _store.Get<Hospital>(_col.Hospital, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Hospital>(_col.Hospital, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<HospitalController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Hospital>(_col.Hospital, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Hospital, id);
            return NoContent();
        }
    }
}
