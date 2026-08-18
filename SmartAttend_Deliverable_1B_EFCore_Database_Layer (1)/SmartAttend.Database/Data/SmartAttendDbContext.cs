using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using SmartAttend.Database.Entities;
using SmartAttend.Database.Infrastructure;
using Microsoft.Extensions.Logging;

namespace SmartAttend.Database.Data;

public sealed class SmartAttendDbContext : DbContext
{
    private readonly ITenantContext _tenantContext;
    private readonly ILogger<SmartAttendDbContext>? _logger;
    private bool _allowTenantFilterBypass;

    public SmartAttendDbContext(DbContextOptions<SmartAttendDbContext> options, ITenantContext tenantContext, ILogger<SmartAttendDbContext>? logger = null) : base(options)
    {
        _tenantContext = tenantContext;
        _logger = logger;
    }

    public Guid? CurrentTenantId => _tenantContext?.TenantId;

    public bool AllowTenantFilterBypass => _allowTenantFilterBypass && (_tenantContext?.IsSuperAdmin == true);

    /// <summary>
    /// Call to explicitly allow a SuperAdmin to bypass tenant filters for this DbContext instance. This action is logged.
    /// </summary>
    public void EnableTenantFilterBypass(string? reason = null)
    {
        _allowTenantFilterBypass = true;
        _logger?.LogInformation("Tenant filter bypass enabled by SuperAdmin. Reason: {Reason}", reason);
    }

    public void DisableTenantFilterBypass()
    {
        _allowTenantFilterBypass = false;
        _logger?.LogInformation("Tenant filter bypass disabled.");
    }

    public DbSet<SubscriptionPlan> SubscriptionPlans => Set<SubscriptionPlan>();
    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<TenantSettings> TenantSettings => Set<TenantSettings>();
    public DbSet<Branch> Branches => Set<Branch>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Designation> Designations => Set<Designation>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Device> Devices => Set<Device>();
    public DbSet<BiometricProfile> BiometricProfiles => Set<BiometricProfile>();
    public DbSet<LivenessSession> LivenessSessions => Set<LivenessSession>();
    public DbSet<AttendancePolicy> AttendancePolicies => Set<AttendancePolicy>();
    public DbSet<Location> Locations => Set<Location>();
    public DbSet<Geofence> Geofences => Set<Geofence>();
    public DbSet<AttendanceEvent> AttendanceEvents => Set<AttendanceEvent>();
    public DbSet<DailyAttendance> DailyAttendances => Set<DailyAttendance>();
    public DbSet<PayrollGroup> PayrollGroups => Set<PayrollGroup>();
    public DbSet<SalaryComponent> SalaryComponents => Set<SalaryComponent>();
    public DbSet<SalaryStructure> SalaryStructures => Set<SalaryStructure>();
    public DbSet<EmployeeSalaryStructure> EmployeeSalaryStructures => Set<EmployeeSalaryStructure>();
    public DbSet<PayrollRun> PayrollRuns => Set<PayrollRun>();
    public DbSet<PayrollEntry> PayrollEntries => Set<PayrollEntry>();
    public DbSet<ApplicationUser> ApplicationUsers => Set<ApplicationUser>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("organization");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SmartAttendDbContext).Assembly);

        // PostgreSQL enum storage as strings for easier interoperability.
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            foreach (var property in entity.GetProperties())
            {
                if (property.ClrType.IsEnum)
                    property.SetColumnType("varchar(40)");
            }
        }

        // Apply global tenant query filters for all entities that have a TenantId property.
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            var tenantProp = entityType.FindProperty("TenantId");
            if (tenantProp is null) continue;

            var clrType = entityType.ClrType;
            var parameter = Expression.Parameter(clrType, "e");

            // EF.Property access to tenant property on entity
            Expression efTenantProperty;
            if (tenantProp.ClrType == typeof(Guid))
            {
                var efPropGuid = Expression.Call(typeof(EF), nameof(EF.Property), new[] { typeof(Guid) }, parameter, Expression.Constant("TenantId"));
                efTenantProperty = Expression.Convert(efPropGuid, typeof(Guid?));
            }
            else
            {
                efTenantProperty = Expression.Call(typeof(EF), nameof(EF.Property), new[] { typeof(Guid?) }, parameter, Expression.Constant("TenantId"));
            }

            // DbContext instance property for current tenant
            var currentTenantProperty = Expression.Property(null, typeof(TenantContext), nameof(TenantContext.CurrentTenantId));

            // equality check
            var equalsCurrent = Expression.Equal(efTenantProperty, currentTenantProperty);

            // if tenant property is nullable, allow global (NULL) records as well
            Expression predicate = equalsCurrent;
            if (tenantProp.IsNullable)
            {
                var nullConst = Expression.Constant(null, typeof(Guid?));
                var isNull = Expression.Equal(efTenantProperty, nullConst);
                predicate = Expression.OrElse(isNull, equalsCurrent);
            }

            // allow explicit bypass for SuperAdmin when enabled on the DbContext instance
            var bypassProperty = Expression.Property(Expression.Constant(this), nameof(AllowTenantFilterBypass));
            var finalPredicate = Expression.Lambda(Expression.OrElse(bypassProperty, predicate), parameter);

            modelBuilder.Entity(clrType).HasQueryFilter(finalPredicate);
        }
    }
}
