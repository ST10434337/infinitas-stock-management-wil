using FirebaseAdmin;
using FirebaseAdmin.Messaging;
using Google.Apis.Auth.OAuth2;

namespace IHMS_api.Services
{
    public class FirebaseInitializer
    {
        
        public static void Initialize(IConfiguration _config)
        {
            var keyPath = _config["Firebase:KeyPath"];

            var credential = CredentialFactory
            .FromFile< ServiceAccountCredential>(keyPath)
            .ToGoogleCredential();

            var app = FirebaseApp.Create(new AppOptions()
            {
                Credential = credential
            });

            Console.WriteLine(app.Options.ProjectId);
        }
    }
}
