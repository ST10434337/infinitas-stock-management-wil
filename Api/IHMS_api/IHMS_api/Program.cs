using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
using IHMS_api.Models;
using IHMS_api.Services;
using Scalar.AspNetCore;


namespace IHMS_api
{
    public class Program
    {
        public static void Main(string[] args)
        {      
            var builder = WebApplication.CreateBuilder(args);

            // intialize Firebase
            FirebaseInitializer.Initialize(builder.Configuration);

            // Register Services
            builder.Services.AddHttpClient<FirebaseAuthService>();
            builder.Services.AddScoped<FirebaseAuthService>();
            builder.Services.Configure<Collections>(
                builder.Configuration.GetSection("Collections")
                );

            // Add services to the container.

            // Firestore
            var client = new FirestoreClientBuilder
            {
                Credential = FirebaseInitializer.Credential
            }.Build();

            builder.Services.AddSingleton(
                 FirestoreDb.Create(builder.Configuration["Firebase:ProjectId"],client)
            );

            builder.Services.AddControllers();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();


            var app = builder.Build();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
                app.MapScalarApiReference(options =>
                {
                    options.Title = "IHMS Api";                    
                });
            }

            app.UseHttpsRedirection();

            // Register Middleware
            app.UseMiddleware<FirebaseAuthMiddleware>();

            app.UseAuthorization();

            app.MapControllers();

            app.Run();
        }
    }
}
