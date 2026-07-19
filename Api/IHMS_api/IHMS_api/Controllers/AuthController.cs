using FirebaseAdmin;
using FirebaseAdmin.Auth;
using Google.Cloud.Firestore;
using Humanizer;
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
    /// <summary>
    /// Provides authentication and user account management endpoints.
    /// </summary>
    /// <remarks>
    /// Supports user registration, login, token refresh, profile retrieval,
    /// and management of Firebase Authentication user information.
    /// </remarks>
    //[Route("api/[controller]")]
    [Route("api/Auth")]   // Simpler Auth Api Path
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly FirebaseAuthService _authService;
        private readonly FirestoreDb _firestore;
        private readonly Collections _col;
        private readonly FirestoreService _store;

        /// <summary>
        /// Initializes a new instance of the <see cref="AuthController"/> class.
        /// </summary>
        /// <param name="authService">The Firebase authentication service.</param>
        /// <param name="firestore">The Firestore database instance.</param>
        /// <param name="col">The configured Firestore collection names.</param>
        public AuthController(FirebaseAuthService authService, FirestoreDb firestore, IOptions<Collections> col)
        {
            _authService = authService;
            _firestore = firestore;
            _col = col.Value;
            _store = new FirestoreService(_firestore);
        }

        /// <summary>
        /// Authenticates a user.
        /// </summary>
        /// <remarks>
        /// Validates the supplied email and password against Firebase Authentication.
        /// Returns Firebase authentication tokens when the login is successful.
        /// </remarks>
        /// <param name="dto">The user's login credentials.</param>
        /// <response code="200">Authentication was successful.</response>
        /// <response code="401">The email or password is invalid.</response>
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var responce = await _authService.Login(dto.Email, dto.Password);

            if (responce == null)
                return Unauthorized("Invalid login");

            return Ok(responce);
        }

        /// <summary>
        /// Updates a user's email address.
        /// </summary>
        /// <remarks>
        /// Updates the user's email address in both Firebase Authentication and
        /// the Firestore user record.
        /// </remarks>
        /// <param name="id">The unique identifier of the user.</param>
        /// <param name="email">The new email address.</param>
        /// <response code="200">The email address was successfully updated.</response>
        /// <response code="404">The specified user was not found.</response>
        /// <response code="409">The email address could not be updated.</response>
        /// <response code="422">The Firestore record could not be updated.</response>
        /// <response code="500">An unexpected server error occurred.</response>
        [HttpPut("updateEmail/{id}")]
        public async Task<IActionResult> UpdateEmail(string id, string email)
        {
            var user = await _store.Get<User>(_col.User, id);
            if (user == null)
                return NotFound("User not found");

            try
            {
                var firebaseUser = await FirebaseAuth.DefaultInstance.UpdateUserAsync(new UserRecordArgs()
                {
                    Uid = id,
                    Email = email
                });

                try
                {
                    var newUser = user;

                    newUser.Email = email;

                    await _store.Put<User>(_col.User, user);
                }
                catch (Exception ex)
                {
                    return UnprocessableEntity(ex.Message);
                }

                return Ok(new
                {
                    message = "Username updated successfully.",
                    uid = firebaseUser.Uid,
                    displayName = firebaseUser.DisplayName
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

        /// <summary>
        /// Updates a user's display name.
        /// </summary>
        /// <remarks>
        /// Updates the user's display name in both Firebase Authentication and
        /// the Firestore user record.
        /// </remarks>
        /// <param name="id">The unique identifier of the user.</param>
        /// <param name="Username">The new display name.</param>
        /// <response code="200">The username was successfully updated.</response>
        /// <response code="404">The specified user was not found.</response>
        /// <response code="409">The username could not be updated.</response>
        /// <response code="422">The Firestore record could not be updated.</response>
        /// <response code="500">An unexpected server error occurred.</response>
        [HttpPut("updateUsername/{id}")]
        public async Task<IActionResult> UpdateUsername(string id, string Username)
        {
            var user = await _store.Get<User>(_col.User,id);
            if (user == null)
                return NotFound("User not found");

            try
            {
                var firebaseUser = await FirebaseAuth.DefaultInstance.UpdateUserAsync(new UserRecordArgs()
                {
                    Uid = id,
                    DisplayName = Username
                });

                try
                {
                    var newUser = user;

                    newUser.Name = Username;

                    await _store.Put<User>(_col.User, user);
                }
                catch (Exception ex)
                {
                    return UnprocessableEntity(ex.Message);
                }

                return Ok(new
                {
                    message = "Username updated successfully.",
                    uid = firebaseUser.Uid,
                    displayName = firebaseUser.DisplayName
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

        /// <summary>
        /// Updates a user's password.
        /// </summary>
        /// <remarks>
        /// Changes the user's password in Firebase Authentication.
        /// </remarks>
        /// <param name="id">The unique identifier of the user.</param>
        /// <param name="password">The user's new password.</param>
        /// <response code="200">The password was successfully updated.</response>
        /// <response code="404">The specified user was not found.</response>
        /// <response code="409">The password could not be updated.</response>
        /// <response code="500">An unexpected server error occurred.</response>
        [HttpPut("updatePass/{id}")]
        public async Task<IActionResult> PasswordUpdate(string id, string password)
        {
            var user = await _store.Get<User>(_col.User,id);
            if (user == null)
                return NotFound("User not found");

            try
            {
                var firebaseUser = await FirebaseAuth.DefaultInstance.UpdateUserAsync(new UserRecordArgs()
                {
                    Uid = id,
                    Password = password
                });

                return Ok(new
                {
                    message = "Password Successfully Updated",
                    firebaseUser.Uid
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

        /// <summary>
        /// Registers a new user.
        /// </summary>
        /// <remarks>
        /// Creates a new Firebase Authentication account and a corresponding
        /// Firestore user record.
        /// </remarks>
        /// <param name="dto">The registration information.</param>
        /// <response code="200">The user was successfully registered.</response>
        /// <response code="409">A user with the supplied details already exists.</response>
        /// <response code="422">The supplied registration information is invalid.</response>
        /// <response code="500">An unexpected server error occurred.</response>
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

        /// <summary>
        /// Retrieves the currently authenticated user.
        /// </summary>
        /// <remarks>
        /// Returns the Firestore user record associated with the authenticated
        /// Firebase user.
        /// </remarks>
        /// <response code="200">The authenticated user's information.</response>
        /// <response code="401">The request is not authenticated.</response>
        /// <response code="404">The user record could not be found.</response>
        [HttpGet("me")]
        public async Task<IActionResult> MeAsync()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
                return Unauthorized();

            var snapshot = await _store.Get<User>(_col.User, userId);

            if (snapshot == null)
                return NotFound("User Not Found");

            return Ok(snapshot);
        }

        /// <summary>
        /// Refreshes an authentication session.
        /// </summary>
        /// <remarks>
        /// Exchanges a valid Firebase refresh token for a new ID token and refresh token.
        /// </remarks>
        /// <param name="dto">The refresh token request.</param>
        /// <response code="200">A new authentication token was issued.</response>
        /// <response code="400">No refresh token was supplied.</response>
        /// <response code="401">The refresh token is invalid or has expired.</response>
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

        /// <summary>
        /// Deletes a user account.
        /// </summary>
        /// <remarks>
        /// Removes the user from Firebase Authentication and deletes the
        /// corresponding Firestore user record.
        /// </remarks>
        /// <param name="id">The unique identifier of the user.</param>
        /// <response code="200">The user was successfully deleted.</response>
        /// <response code="409">The user could not be deleted.</response>
        /// <response code="500">An unexpected server error occurred.</response>
        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveUser(string id)
        {
            try
            {
                await FirebaseAuth.DefaultInstance.DeleteUserAsync(id);
                await _store.Delete(_col.User, id);
            }
            catch (FirebaseAuthException ex)
            {
                return Conflict(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }

            return Ok();

        }

#pragma warning disable CS1591
        [NonAction]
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
#pragma warning restore CS1591
}