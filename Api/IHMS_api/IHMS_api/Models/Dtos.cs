namespace IHMS_api.Models
{
    /// <summary>
    /// Data Transfer Class for Registering User
    /// </summary>
    public class RegisterDto
    {
        /// <summary>
        /// User email address.
        /// </summary>
        public string Email { get; set; } = string.Empty;
        /// <summary>
        /// Password (minimum 8 characters).
        /// </summary>
        public string Password { get; set; } = string.Empty;
        /// <summary>
        /// Display name.
        /// </summary>
        public string Name { get; set; } = string.Empty;

        // For user Table
        /// <summary>
        /// Role Id.
        /// </summary>
        public string RoleId { get; set; } = "standard";    // Foreign
        /// <summary>
        /// Active Status.
        /// </summary>
        public string Status { get; set; } = "Inactive";
    }
    /// <summary>
    /// Data Transfer Class for Login Credentials
    /// </summary>
    public class LoginDto
    {
        /// <summary>
        /// User email address.
        /// </summary>
        public string Email { get; set; } = string.Empty;
        /// <summary>
        /// Password (minimum 8 characters).
        /// </summary>
        public string Password { get; set; } = string.Empty;
    }
    /// <summary>
    /// Data Transfer Class for Refresh Tokens
    /// </summary>
    public class RefreshTokenDto
    {
        /// <summary>
        /// Refresh Token.
        /// </summary>
        public string RefreshToken { get; set; } = string.Empty;
    }
}
