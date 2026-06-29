using FirebaseAdmin.Auth;

namespace IHMS_api.Services
{
    public class FirebaseAuthMiddleware
    {
        private readonly RequestDelegate _next;

        public FirebaseAuthMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task Invoke(HttpContext context)
        {
            var path = context.Request.Path;

            // ✅ ALWAYS allow non-protected endpoints FIRST
            if (path.StartsWithSegments("/scalar") ||
                path.StartsWithSegments("/openapi") ||
                path.StartsWithSegments("/swagger") ||
                path.StartsWithSegments("/api/auth/login") ||
                path.StartsWithSegments("/api/auth/register"))
            {
                await _next(context);
                return;
            }

            var header = context.Request.Headers["Authorization"].FirstOrDefault();

            Console.WriteLine("HEADERS:");
            foreach (var h in context.Request.Headers)
            {
                Console.WriteLine($"{h.Key}: {h.Value}");
            }

            if (string.IsNullOrEmpty(header) || !header.StartsWith("Bearer "))
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsync("Missing token");
                return;
            }

            try
            {
                var token = header.Substring("Bearer ".Length);

                var decoded = await FirebaseAuth.DefaultInstance.VerifyIdTokenAsync(token);

                context.Items["UserId"] = decoded.Uid;
            }
            catch
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsync("Invalid token");
                return;
            }

            await _next(context); // ✅ MUST ALWAYS REACH HERE
        }
    }
}
