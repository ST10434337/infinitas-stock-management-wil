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

        public async Task<string?> Login(string email, string password)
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

            return result?.IdToken;
        }
    }
    public class FirebaseLoginResponse
    {
        public string IdToken { get; set; } = string.Empty;
    }
}
