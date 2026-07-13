using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QuotationController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public QuotationController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }

        // GET: api/<QuotationController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Quotation> list = await _store.Get<Quotation>(_col.Quotation);

            return Ok(list);
        }

        // GET api/<QuotationController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Quotation>(_col.Quotation, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<QuotationController>
        [HttpPost]
        public async Task<IActionResult> Post(Quotation entity)
        {
            // Get Foreigns
            // Hospital
            var order = await _store.Get<Hospital>(_col.Hospital, entity.Hospital);

            if (order == null)
                return NotFound("Hospital Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Quotation>(_col.Quotation, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<QuotationController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Quotation entity)
        {
            // Get Foreigns
            // Hospital
            var order = await _store.Get<Hospital>(_col.Hospital, entity.Hospital);

            if (order == null)
                return NotFound("Hospital Not Found");

            var snapshot = await _store.Get<Quotation>(_col.Quotation, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Quotation>(_col.Batch, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<QuotationController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Quotation>(_col.Quotation, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Batch, id);

            return NoContent();
        }
    }
}
