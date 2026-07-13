using FirebaseAdmin;
using FirebaseAdmin.Auth;
using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using System.Security.Claims;
using System.Text;
using System.Text.Json;

namespace IHMS_api.Controllers
{
    //[Route("api/[controller]")]
    [Route("api/Auth")]   // Simpler Auth Api Path
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly FirebaseAuthService _authService;
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        public AuthController(FirebaseAuthService authService, FirestoreDb firestore, IOptions<Collections> col)
        {
            _authService = authService;
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(_firestore);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var responce = await _authService.Login(dto.Email, dto.Password);

            if (responce == null)
                return Unauthorized("Invalid login");

            return Ok(responce);
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            // Data Validation
            if (dto.Email == null) 
                return UnprocessableEntity("Missing Email");
            if (dto.Password == null)
                return UnprocessableEntity("Missing Password");
            if (dto.Name == null)
                return UnprocessableEntity("Missing Username");


            var userArgs = new UserRecordArgs()
            {
                Email = dto.Email,
                Password = dto.Password,
                DisplayName = dto.Name
            };

            try
            {
                var firebaseUser = await FirebaseAuth.DefaultInstance.CreateUserAsync(userArgs);

                try
                {
                    var user = new User { 
                        Id = firebaseUser.Uid,
                        Email = dto.Email,
                        Name = dto.Name,
                        RoleId = dto.RoleId,
                        Status = dto.Status
                    };

                    await _store.Post<User>(_col.User,user);

                    //await _firestore
                    //    .Collection("users")
                    //    .Document(firebaseUser.Uid)
                    //    .SetAsync(user);
                }
                catch (Exception ex)
                {
                    return UnprocessableEntity(ex.Message);
                }

                return Ok(new
                {
                    firebaseUser.Uid,
                    firebaseUser.Email
                });
            }
            catch (FirebaseAuthException ex)
            {
                return Conflict(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet("me")]
        public async Task<IActionResult> MeAsync()
        {
            //var userId = HttpContext.Items["UserId"]?.ToString();
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
                return Unauthorized();

            //DocumentReference userDocRef = _firestore
            //    .Collection("users")
            //    .Document(userId);

            //DocumentSnapshot snapshot = await userDocRef.GetSnapshotAsync();

            var snapshot = await _store.Get<User>(_col.User, userId);

            if (snapshot == null)
                return NotFound("User Not Found");

            //var user = snapshot.ConvertTo<User>();
            return Ok(snapshot);
        }

        [HttpPost("refresh")]
        public async Task<IActionResult> Refresh(RefreshTokenDto dto)
        {
            // Ensure the client actually sent a refresh token.
            if (string.IsNullOrWhiteSpace(dto.RefreshToken))
                return BadRequest("Refresh token is required.");

            var refresh = await _authService.Refresh(dto.RefreshToken);

            if (refresh == null)
                return Unauthorized(new
                {
                    Error = "invalid_refresh_token",
                    Message = "Your session has expired. Please sign in again."
                });

            return Ok(refresh);
        }

        public async Task<string?> ValidateToken(string token)
        {
            try
            {
                FirebaseToken decoded =
                    await FirebaseAuth.DefaultInstance.VerifyIdTokenAsync(token);

                return decoded.Uid;
            }
            catch
            {
                return null;
            }
        }
    }
}
