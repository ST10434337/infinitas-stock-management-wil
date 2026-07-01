using FirebaseAdmin;
using FirebaseAdmin.Messaging;
using Google.Apis.Auth.OAuth2;

namespace IHMS_api.Services
{
    public class FirebaseInitializer
    {
        public static void Initialize()
        {
            var app = FirebaseApp.Create(new AppOptions()
            {
                Credential = GoogleCredential.FromFile("infinitas-firebase-key.json")
            });

            Console.WriteLine(app.Options.ProjectId);
        }
    }
}
