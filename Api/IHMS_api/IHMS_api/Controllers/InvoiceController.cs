using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace IHMS_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InvoiceController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public InvoiceController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }
        // GET: api/<InvoiceController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Invoice> list = await _store.Get<Invoice>(_col.Invoice);

            return Ok(list);
        }

        // GET api/<InvoiceController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Invoice>(_col.Invoice, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<InvoiceController>
        [HttpPost]
        public async Task<IActionResult> Post(Invoice entity)
        {
            // Get Foreigns
            // Sales Order
            var order = await _store.Get<SalesOrder>(_col.SalesOrder, entity.OrderId);

            if (order == null)
                return NotFound("Sales Order Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Invoice>(_col.Invoice, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<InvoiceController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Invoice entity)
        {
            // Get Foreigns
            // Sales Order
            var order = await _store.Get<SalesOrder>(_col.SalesOrder, entity.OrderId);

            if (order == null)
                return NotFound("Sales Order Not Found");

            var snapshot = await _store.Get<Invoice>(_col.Invoice, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Invoice>(_col.Invoice, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<InvoiceController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Invoice>(_col.Invoice, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Invoice, id);

            return NoContent();
        }
    }
}
