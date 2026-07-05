using FirebaseAdmin;
using FirebaseAdmin.Auth;
using Google.Cloud.Firestore;
using IHMS_api.Models;
using IHMS_api.Services;
using Microsoft.AspNetCore.Mvc;
using System.Text;

namespace IHMS_api.Controllers
{
    //[Route("api/[controller]")]
    [Route("api/Auth")]   // Simpler Auth Api Path
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly FirebaseAuthService _authService;
        private readonly FirestoreDb _firestore;

        public AuthController(FirebaseAuthService authService, FirestoreDb firestore)
        {
            _authService = authService;
            _firestore = firestore;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var token = await _authService.Login(dto.Email, dto.Password);

            if (token == null)
                return Unauthorized("Invalid login");

            return Ok(new { token });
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
                        Uid = firebaseUser.Uid,
                        Email = dto.Email,
                        Name = dto.Name,
                        RoleId = dto.RoleId,
                        Status = dto.Status
                    };

                    await _firestore
                        .Collection("users")
                        .Document(firebaseUser.Uid)
                        .SetAsync(user);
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
            var userId = HttpContext.Items["UserId"]?.ToString();

            if (userId == null)
                return Unauthorized();

            //var user = await FirebaseAuth.DefaultInstance.GetUserAsync(userId);
            DocumentReference userDocRef = _firestore
                .Collection("users")
                .Document(userId);

            DocumentSnapshot snapshot = await userDocRef.GetSnapshotAsync();

            if (!snapshot.Exists)
                return NotFound("User Not Found");

            var user = snapshot.ConvertTo<User>();
            return Ok(user);

            //return Ok(new
            //{
            //    userId = user.Uid,
            //    email = user.Email,
            //    name = user.DisplayName,
            //    emailVerified = user.EmailVerified
            //});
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
