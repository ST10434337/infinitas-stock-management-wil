using FirebaseAdmin;
using Google.Apis.Auth.OAuth2;

namespace IHMS_api.Services
{
    public class FirebaseInitializer
    {
        public static void Initialize()
        {
            FirebaseApp.Create(new AppOptions()
            {
                Credential = GoogleCredential.FromFile("firebasekey.json")
            });
        }
    }
}
