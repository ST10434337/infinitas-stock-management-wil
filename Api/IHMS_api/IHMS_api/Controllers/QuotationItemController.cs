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
    public class QuotationItemController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public QuotationItemController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }
        // GET: api/<QuotationItemController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<QuotationItem> list = await _store.Get<QuotationItem>(_col.QuotationItem);

            return Ok(list);
        }

        // GET api/<QuotationItemController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<QuotationItem>(_col.QuotationItem, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<QuotationItemController>
        [HttpPost]
        public async Task<IActionResult> Post(QuotationItem entity)
        {
            // Get Foreigns
            // Quotation
            var order = await _store.Get<Quotation>(_col.SalesOrder, entity.QuatationId);

            if (order == null)
                return NotFound("Quotation Not Found");

            // Product
            var product = await _store.Get<Product>(_col.Product, entity.ProductId);

            if (product == null)
                return NotFound("Product Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<QuotationItem>(_col.QuotationItem, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<QuotationItemController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, QuotationItem entity)
        {
            // Get Foreigns
            // Quotation
            var order = await _store.Get<Quotation>(_col.SalesOrder, entity.QuatationId);

            if (order == null)
                return NotFound("Quotation Not Found");

            // Product
            var product = await _store.Get<Product>(_col.Product, entity.ProductId);

            if (product == null)
                return NotFound("Product Not Found");

            var snapshot = await _store.Get<QuotationItem>(_col.QuotationItem, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<QuotationItem>(_col.QuotationItem, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<QuotationItemController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<QuotationItem>(_col.QuotationItem, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.QuotationItem, id);

            return NoContent();
        }
    }
}
