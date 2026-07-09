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
    public class ProductsController : ControllerBase
    {

        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public ProductsController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }
        // GET: api/<ProductsController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<Product> list = await _store.Get<Product>(_col.Product);

            return Ok(list);
        }

        // GET api/<ProductsController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Product>(_col.Product, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<ProductsController>
        [HttpPost]
        public async Task<IActionResult> Post(Product entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Product>(_col.Product, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<ProductsController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Product entity)
        {
            var snapshot = await _store.Get<Product>(_col.Product,id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<Product>(_col.Product, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<ProductsController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Product>(_col.Product, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Product, id);

            return NoContent();
        }
    }
}
