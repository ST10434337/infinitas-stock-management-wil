using FirebaseAdmin.Auth;
using System.Security.Claims;

namespace IHMS_api.Services
{
#pragma warning disable CS1591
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
                path.StartsWithSegments("/api/auth/register") ||
                path.StartsWithSegments("/api/auth/refresh"))
            {
                await _next(context);
                return;
            }

            var header = context.Request.Headers["Authorization"].FirstOrDefault();

            //Console.WriteLine("HEADERS:");
            //foreach (var h in context.Request.Headers)
            //{
            //    Console.WriteLine($"{h.Key}: {h.Value}");
            //}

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

                var claims = new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, decoded.Uid),
                    new Claim("uid", decoded.Uid),
                    new Claim(ClaimTypes.Email, decoded.Claims["email"]?.ToString() ?? "")
                };

                context.User = new ClaimsPrincipal(
                    new ClaimsIdentity(claims, "Firebase"));

                context.Items["UserId"] = decoded.Uid;
            }
            catch (FirebaseAuthException ex)
            {
                if (ex.AuthErrorCode == AuthErrorCode.ExpiredIdToken)
                {
                    context.Response.StatusCode = 401;

                    await context.Response.WriteAsJsonAsync(new
                    {
                        error = "token_expired"
                    });

                    return;
                }

                context.Response.StatusCode = 401;

                await context.Response.WriteAsJsonAsync(new
                {
                    error = "invalid_token"
                });
            }catch
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsync("Authentication Error");
            }

            await _next(context); // ✅ MUST ALWAYS REACH HERE
        }
    }
#pragma warning restore CS1591

}
