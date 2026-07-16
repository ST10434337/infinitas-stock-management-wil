using System.Text.Json.Serialization;

namespace IHMS_api.Services
{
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
    public class FirebaseLoginResponse
    {
        public string IdToken { get; set; } = string.Empty;
        public string RefreshToken { get; set; } = string.Empty;
        public string ExpiresIn {  get; set; } = string.Empty;
        public string LocalId {  get; set; } = string.Empty;
    }
    public class RefreshResult
    {
        public bool Success { get; set; } = false;
        public FirebaseLoginResponse? Token { get; set; } = null;
        public string? Error { get; set; } = string.Empty;
    }
    public class FirebaseRefreshResponse
    {
        [JsonPropertyName("id_token")]
        public string IdToken { get; set; } = string.Empty;

        [JsonPropertyName("refresh_token")]
        public string RefreshToken { get; set; } = string.Empty;

        [JsonPropertyName("expires_in")]
        public string ExpiresIn { get; set; } = string.Empty;

        [JsonPropertyName("user_id")]
        public string UserId { get; set; } = string.Empty;
    }
}
