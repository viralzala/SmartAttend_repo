namespace SmartAttend.Database.Infrastructure;

public interface ITenantContext
{
    Guid? TenantId { get; }
    bool IsSuperAdmin { get; }
}
