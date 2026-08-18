using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using SmartAttend.Database.Infrastructure;

namespace SmartAttend.Api.Middleware;

public class TenantMiddleware
{
    private readonly RequestDelegate _next;

    public TenantMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context)
    {
        var user = context.User;
        if (user?.Identity?.IsAuthenticated == true)
        {
            var tenant = user.FindFirst("tenant_id")?.Value;
            if (string.IsNullOrWhiteSpace(tenant) || !Guid.TryParse(tenant, out var tenantId))
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                await context.Response.WriteAsJsonAsync(new { error = "Invalid or missing tenant_id claim." });
                return;
            }
            TenantContext.CurrentTenantId = tenantId;
        }
        else
        {
            TenantContext.CurrentTenantId = null;
        }

        await _next(context);
    }
}
