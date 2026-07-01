using FirebaseAdmin;
using FirebaseAdmin.Auth;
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

        public AuthController(FirebaseAuthService authService)
        {
            _authService = authService;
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
            var userArgs = new UserRecordArgs()
            {
                Email = dto.Email,
                Password = dto.Password,
                DisplayName = dto.Name
            };
            Console.WriteLine($"Firebase Project: {FirebaseApp.DefaultInstance.Options.ProjectId}");
            try
            {
                var user = await FirebaseAuth.DefaultInstance.CreateUserAsync(userArgs);

                return Ok(new
                {
                    user.Uid,
                    user.Email
                });
            }
            catch (Exception ex)
            {
                return Conflict("User Exists Already");
            }
            
        }

        [HttpGet("me")]
        public async Task<IActionResult> MeAsync()
        {
            var userId = HttpContext.Items["UserId"]?.ToString();


            if (userId == null)
                return Unauthorized();

            var user = await FirebaseAuth.DefaultInstance.GetUserAsync(userId);

            return Ok(new
            {
                userId = user.Uid,
                email = user.Email,
                name = user.DisplayName,
                emailVerified = user.EmailVerified
            });

            //var email = HttpContext.Items["Email"];

            //return Ok(new
            //{
            //    userId,
            //    email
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
