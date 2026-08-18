using System.Security.Claims;
using Microsoft.AspNetCore.Http;

namespace SmartAttend.Database.Infrastructure;

public sealed class TenantContext : ITenantContext
{
    private static readonly System.Threading.AsyncLocal<Guid?> _currentTenantId = new();
    private readonly IHttpContextAccessor _accessor;

    public TenantContext(IHttpContextAccessor accessor)
    {
        _accessor = accessor;
    }

    public Guid? TenantId
    {
        get
        {
            var value = _accessor.HttpContext?.User.FindFirstValue("tenant_id");
            return Guid.TryParse(value, out var id) ? id : null;
        }
    }

    public static Guid? CurrentTenantId
    {
        get => _currentTenantId.Value;
        set => _currentTenantId.Value = value;
    }

    public bool IsSuperAdmin => _accessor.HttpContext?.User.IsInRole("SUPER_ADMIN") == true;
}
