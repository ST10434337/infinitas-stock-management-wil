using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RolesController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;
        public RolesController(FirestoreDb firestore, IOptions<Collections> col) 
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }
        // GET: api/<RolesController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var list = await _store.Get<Role>(_col.Role);
            return Ok(list);
        }

        // GET api/<RolesController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Role>(_col.Role, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        // POST api/<RolesController>
        [HttpPost]
        public async Task<IActionResult> Post(Role entity)
        {
            entity.Id = Guid.NewGuid().ToString();

            await _store.Post<Role>(_col.Role,entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // PUT api/<RolesController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Role entity)
        {
            var snapshot = await _store.Get<Role>(_col.Role, id);

            if (snapshot == null)
                return NotFound();

            await _store.Put<Role>(_col.Role, entity);

            return CreatedAtAction(nameof(Get),
                new { id = entity.Id },
                entity);
        }

        // DELETE api/<RolesController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var snapshot = await _store.Get<Role>(_col.Role, id);

            if (snapshot == null)
                return NotFound();

            await _store.Delete(_col.Role, id);

            return NoContent();
        }
    }
}
