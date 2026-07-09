using Google.Cloud.Firestore;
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
    public class ProductMovementController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public ProductMovementController(FirestoreDb firestore, IOptions<Collections> col)
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(_firestore);
        }
        // GET: api/<ProductMovementController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            List<ProductMovement> list = await _store.Get<ProductMovement>(_col.Movement);

            return Ok(list);
        }

        // GET api/<ProductMovementController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<ProductMovement>(_col.Movement, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<ProductMovementController>
        [HttpPost]
        public async Task<IActionResult> Post(ProductMovement entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<ProductMovement>(_col.Movement, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<ProductMovementController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, ProductMovement entity)
        {
            var snapshot = await _store.Get<ProductMovement>(_col.Movement, id);

            if (snapshot == null)
                return NotFound();

            entity.Id = id;

            await _store.Put<ProductMovement>(_col.Movement, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<ProductMovementController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<ProductMovement>(_col.Movement, id);

            if (snapshot == null)
                return NotFound();
                
                await _store.Delete(_col.Movement, id);
            return NoContent();
        }
    }
}
