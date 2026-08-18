using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using SmartAttend.Database.Infrastructure;

namespace SmartAttend.Database.Data;

public sealed class TenantSaveChangesInterceptor : SaveChangesInterceptor
{
    private readonly ITenantContext _tenantContext;

    public TenantSaveChangesInterceptor(ITenantContext tenantContext)
    {
        _tenantContext = tenantContext;
    }

    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        if (eventData.Context is SmartAttendDbContext db && _tenantContext.TenantId is Guid tenantId && !_tenantContext.IsSuperAdmin)
        {
            foreach (var entry in db.ChangeTracker.Entries())
            {
                var prop = entry.Properties.FirstOrDefault(p => p.Metadata.Name == "TenantId");
                if (prop is null) continue;

                if (entry.State == EntityState.Added && prop.CurrentValue is null)
                    prop.CurrentValue = tenantId;

                if (entry.State == EntityState.Added && prop.CurrentValue is Guid existing && existing != tenantId && tenantId != Guid.Empty)
                    throw new InvalidOperationException("Cross-tenant write rejected.");
            }
        }

        return base.SavingChangesAsync(eventData, result, cancellationToken);
    }
}
