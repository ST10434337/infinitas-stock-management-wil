using FirebaseAdmin;
using FirebaseAdmin.Messaging;
using Google.Apis.Auth.OAuth2;

namespace IHMS_api.Services
{
#pragma warning disable CS1591 
    public class FirebaseInitializer
    {
        public static GoogleCredential Credential { get; private set; } = null!;

        public static void Initialize(IConfiguration _config)
        {
            var keyPath = _config["Firebase:KeyPath"];

            Credential = CredentialFactory
            .FromFile< ServiceAccountCredential>(keyPath)
            .ToGoogleCredential();

            var app = FirebaseApp.Create(new AppOptions()
            {
                Credential = Credential
            });

        }
    }
#pragma warning restore CS1591 
}
