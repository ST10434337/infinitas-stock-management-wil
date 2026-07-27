using Google.Cloud.Firestore;
using IHMS_api.Models;

namespace IHMS_api.Services
{
#pragma warning disable CS1591 

    public class FirestoreService
    {
        private readonly FirestoreDb _firestore;
        public FirestoreService(FirestoreDb firestore) 
        { 
            _firestore = firestore;
        }

        public async Task<List<T>> Get<T>(string col) where T : class, IEntity
        {
            var snapshot = await _firestore
                .Collection(col)
                .GetSnapshotAsync();

            List<T> list = snapshot
                .Select(x => x.ConvertTo<T>())
                .ToList();

            return list;
        }

        public async Task<T?> Get<T>(string col, string id) where T : class, IEntity
        {
            var snapshot = await _firestore
                .Collection(col)
                .Document(id)
                .GetSnapshotAsync();

            if (!snapshot.Exists)
                return null;

            return snapshot.ConvertTo<T>();
        }

        public async Task Post<T>(string col, T entity) where T : class, IEntity
        {
            await _firestore
                .Collection (col)
                .Document(entity.Id)
                .CreateAsync(entity);
        }

        public async Task Put<T>(string col, T entity) where T : class, IEntity
        {
            await _firestore
                .Collection(col)
                .Document(entity.Id)
                .SetAsync(entity);
        }

        public async Task Delete(string col,string id)
        {
            await _firestore
                .Collection(col)
                .Document (id)
                .DeleteAsync();
        }
    }
#pragma warning restore CS1591 

}
