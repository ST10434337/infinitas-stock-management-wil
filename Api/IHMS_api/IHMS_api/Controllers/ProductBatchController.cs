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
    public class ProductBatchController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public ProductBatchController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }
        // GET: api/<ProductBatchController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<ProductBatch> list = await _store.Get<ProductBatch>(_col.Batch);

            return Ok(list);
        }

        // GET api/<ProductBatchController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<ProductBatch>(_col.Batch, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<ProductBatchController>
        [HttpPost]
        public async Task<IActionResult> Post(ProductBatch entity)
        {
            // Get Foreigns
            // Product
            var order = await _store.Get<Product>(_col.SalesOrder, entity.ProductId);

            if (order == null)
                return NotFound("Product Not Found");

            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<ProductBatch>(_col.Batch, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<ProductBatchController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, ProductBatch entity)
        {
            // Get Foreigns
            // Product
            var order = await _store.Get<Product>(_col.SalesOrder, entity.ProductId);

            if (order == null)
                return NotFound("Sales Order Not Found");

            var snapshot = await _store.Get<ProductBatch>(_col.Batch, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<ProductBatch>(_col.Batch, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<ProductBatchController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<ProductBatch>(_col.Batch, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Batch, id);

            return NoContent();
        }
    }
}
