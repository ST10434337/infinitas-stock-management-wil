using System.Text.Json.Serialization;

namespace IHMS_api.Services
{
#pragma warning disable CS1591

    public class FirebaseAuthService
    {
        private readonly HttpClient _http;
        private readonly IConfiguration _config;

        public FirebaseAuthService(HttpClient http, IConfiguration config)
        {
            _http = http;
            _config = config;
        }

        public async Task<FirebaseLoginResponse?> Login(string email, string password)
        {
            var apiKey = _config["Firebase:ApiKey"];

            var request = new
            {
                email,
                password,
                returnSecureToken = true
            };

            var response = await _http.PostAsJsonAsync(
                $"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={apiKey}",
                request
            );

            if (!response.IsSuccessStatusCode)
                return null;

            var result = await response.Content.ReadFromJsonAsync<FirebaseLoginResponse>();

            return result ?? null;
        }

        public async Task<RefreshResult?> Refresh(string token)
        {
            var apiKey = _config["Firebase:ApiKey"];

            var url = $"https://securetoken.googleapis.com/v1/token?key={apiKey}";

            var body = new FormUrlEncodedContent(new[]
            {
                new KeyValuePair<string, string>("grant_type", "refresh_token"),
                new KeyValuePair<string, string>("refresh_token", token)
            });

            var response = await _http.PostAsync(url, body);

            var result = new RefreshResult();

            if (!response.IsSuccessStatusCode)
            {
                result.Success = false;
                result.Error = "not_success_code";
                return result;
            }

            var firebaseResponse = await response.Content.ReadFromJsonAsync<FirebaseRefreshResponse>();

            if (firebaseResponse == null)
            {
                result.Success = false;
                result.Error = "token_not_found";
                return result;
            }

            var tokenResult = new FirebaseLoginResponse
            {
                IdToken = firebaseResponse.IdToken,
                RefreshToken = firebaseResponse.RefreshToken,
                ExpiresIn = firebaseResponse.ExpiresIn,
                LocalId = firebaseResponse.UserId
            };

            result.Success = true;
            result.Token = tokenResult;
            return result;
        }        
    }
#pragma warning restore CS1591

    /// <summary>
    /// Represents the authentication response returned by Firebase after a successful sign-in.
    /// </summary>
    /// <remarks>
    /// Contains the authentication token, refresh token, token expiry,
    /// and the unique identifier of the authenticated user.
    /// </remarks>
    public class FirebaseLoginResponse
    {
        /// <summary>
        /// Firebase ID token used to authenticate API requests.
        /// </summary>
        public string IdToken { get; set; } = string.Empty;

        /// <summary>
        /// Refresh token used to obtain a new ID token.
        /// </summary>
        public string RefreshToken { get; set; } = string.Empty;

        /// <summary>
        /// Number of seconds until the ID token expires.
        /// </summary>
        public string ExpiresIn { get; set; } = string.Empty;

        /// <summary>
        /// Unique identifier of the authenticated Firebase user.
        /// </summary>
        public string LocalId { get; set; } = string.Empty;
    }

    /// <summary>
    /// Represents the result of a refresh token request.
    /// </summary>
    /// <remarks>
    /// Indicates whether the refresh operation was successful and
    /// contains either the refreshed authentication tokens or an error message.
    /// </remarks>
    public class RefreshResult
    {
        /// <summary>
        /// Indicates whether the refresh operation completed successfully.
        /// </summary>
        public bool Success { get; set; } = false;

        /// <summary>
        /// The refreshed authentication tokens returned by Firebase.
        /// </summary>
        public FirebaseLoginResponse? Token { get; set; } = null;

        /// <summary>
        /// Error message describing why the refresh request failed.
        /// </summary>
        public string? Error { get; set; } = string.Empty;
    }

    /// <summary>
    /// Represents the response returned by Firebase when exchanging a refresh token.
    /// </summary>
    /// <remarks>
    /// This model maps directly to Firebase's Secure Token API response.
    /// </remarks>
    public class FirebaseRefreshResponse
    {
        /// <summary>
        /// New Firebase ID token.
        /// </summary>
        [JsonPropertyName("id_token")]
        public string IdToken { get; set; } = string.Empty;

        /// <summary>
        /// New refresh token issued by Firebase.
        /// </summary>
        [JsonPropertyName("refresh_token")]
        public string RefreshToken { get; set; } = string.Empty;

        /// <summary>
        /// Number of seconds until the ID token expires.
        /// </summary>
        [JsonPropertyName("expires_in")]
        public string ExpiresIn { get; set; } = string.Empty;

        /// <summary>
        /// Unique identifier of the authenticated Firebase user.
        /// </summary>
        [JsonPropertyName("user_id")]
        public string UserId { get; set; } = string.Empty;
    }


}
