using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace IHMS_api.Controllers
{
    /// <summary>
    /// Provides endpoints for managing roles stored in Firestore.
    /// </summary>
    /// <remarks>
    /// Allows clients to create, retrieve, update, and delete records.
    /// </remarks>
    [Route("api/[controller]")]
    [ApiController]
    public class RolesController : ControllerBase
    {
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;
        /// <summary>
        /// Initializes a new instance of the controller.
        /// </summary>
        /// <param name="firestore">The Firestore database.</param>
        /// <param name="col">Application collection configuration.</param>
        public RolesController(FirestoreDb firestore, IOptions<Collections> col) 
        {
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(firestore);
        }
        /// <summary>
        /// List roles.
        /// </summary>
        /// <returns>A collection of all roles.</returns>
        /// <response code="200">Returns the list of roles.</response>
        
        // GET: api/<RolesController>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var list = await _store.Get<Role>(_col.Role);
            return Ok(list);
        }

        /// <summary>
        /// Get Role.
        /// </summary>
        /// <param name="id">The unique ID of the role.</param>
        /// <returns>The requested role.</returns>
        /// <response code="200">The role was found.</response>
        /// <response code="404">No role exists with the supplied ID.</response>
        // GET api/<RolesController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(string id)
        {
            var snapshot = await _store.Get<Role>(_col.Role, id);

            if (snapshot == null)
                return NotFound();

            return Ok(snapshot);
        }

        /// <summary>
        /// Creates role.
        /// </summary>
        /// <param name="entity">The role to create.</param>
        /// <returns>The newly created role.</returns>
        /// <remarks>
        /// A new GUID is automatically generated for the role's ID.
        /// </remarks>
        /// <response code="201">The role was successfully created.</response>
        /// <response code="400">The supplied role data is invalid.</response>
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

        /// <summary>
        /// Updates role.
        /// </summary>
        /// <param name="id">The ID of the role to update.</param>
        /// <param name="entity">The updated role information.</param>
        /// <returns>The updated role.</returns>
        /// <remarks>
        /// The supplied ID must match an existing role. The existing document is replaced with the supplied data.
        /// </remarks>
        /// <response code="201">The role was successfully updated.</response>
        /// <response code="404">No role exists with the supplied ID.</response>
        // PUT api/<RolesController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(string id, Role entity)
        {
            var snapshot = await _store.Get<Role>(_col.Role, id);

            if (snapshot == null)
                return NotFound();

            await _store.Put<Role>(_col.Role, entity);

            return Ok(entity);
        }

        /// <summary>
        /// Delete role.
        /// </summary>
        /// <param name="id">The ID of the role to delete.</param>
        /// <returns>No content.</returns>
        /// <response code="204">The role was successfully deleted.</response>
        /// <response code="404">No role exists with the supplied ID.</response>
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
