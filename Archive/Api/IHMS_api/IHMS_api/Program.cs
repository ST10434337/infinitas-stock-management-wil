using IHMS_api.Data;
using Microsoft.EntityFrameworkCore;
using IHMS_api.Services;
using Microsoft.OpenApi;
using Scalar.AspNetCore;
using System.Reflection;


namespace IHMS_api
{
#pragma warning disable CS1591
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


            // Add services to the container.
            builder.Services.AddDbContext<IhmsDbContext>(options =>
                options.UseNpgsql(
                    builder.Configuration.GetConnectionString("DefaultConnection")));
                        
            builder.Services.AddControllers();

            // SwashBuckle
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "IHMS API",
                    Version = "v1",
                    Description = "IHMS REST API"
                });

                var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
                var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);

                Console.WriteLine(xmlPath);
                Console.WriteLine(File.Exists(xmlPath));

                options.IncludeXmlComments(xmlPath, true);
            });


            var app = builder.Build();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                //app.MapOpenApi();
                app.UseSwagger();
                app.UseSwaggerUI(options =>
                {
                    options.SwaggerEndpoint("/swagger/v1/swagger.json", "IHMS API");
                });

                app.MapScalarApiReference(options =>
                {
                    options.Title = "IHMS Api";
                    options.WithOpenApiRoutePattern("/swagger/{documentName}/swagger.json");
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
#pragma warning restore CS1591  
}
