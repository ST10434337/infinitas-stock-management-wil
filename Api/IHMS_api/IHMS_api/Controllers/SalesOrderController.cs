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
    public class SalesOrderController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;
        public SalesOrderController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }
        // GET: api/<QuotationItemController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<SalesOrder> list = await _store.Get<SalesOrder>(_col.SalesOrder);

            return Ok(list);
        }

        // GET api/<QuotationItemController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<SalesOrder>(_col.SalesOrder, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<QuotationItemController>
        [HttpPost]
        public async Task<IActionResult> Post(SalesOrder entity)
        {
            // Get Foreigns
            // Hospital
            var hospital = await _store.Get<Hospital>(_col.Hospital, entity.HospitalId);

            if (hospital == null)
                return NotFound("Hospital Not Found");

            // SalesRep
            var rep = await _store.Get<Role>(_col.User, entity.SalesRepId);

            if (rep == null)
                return NotFound("SalesRep Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<SalesOrder>(_col.SalesOrder, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<QuotationItemController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, SalesOrder entity)
        {
            // Get Foreigns
            // Hospital
            var hospital = await _store.Get<Hospital>(_col.Hospital, entity.HospitalId);

            if (hospital == null)
                return NotFound("Hospital Not Found");

            // SalesRep
            var rep = await _store.Get<Role>(_col.User, entity.SalesRepId);

            if (rep == null)
                return NotFound("SalesRep Not Found");

            var snapshot = await _store.Get<SalesOrder>(_col.SalesOrder, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<SalesOrder>(_col.SalesOrder, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<QuotationItemController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<SalesOrder>(_col.SalesOrder, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.SalesOrder, id);

            return NoContent();
        }
    }
}
