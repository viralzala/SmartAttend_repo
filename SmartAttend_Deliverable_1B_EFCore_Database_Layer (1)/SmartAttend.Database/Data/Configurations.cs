using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartAttend.Database.Entities;

namespace SmartAttend.Database.Data;

internal static class C
{
    public static void TenantOwned<TEntity>(EntityTypeBuilder<TEntity> b) where TEntity : class
    {
        b.Property<Guid>("TenantId").IsRequired();
    }
}

public sealed class TenantConfiguration : IEntityTypeConfiguration<Tenant>
{
    public void Configure(EntityTypeBuilder<Tenant> b)
    {
        b.ToTable("tenants", "platform");
        b.HasKey(x => x.Id);
        b.Property(x => x.TenantCode).HasMaxLength(50).IsRequired();
        b.HasIndex(x => x.TenantCode).IsUnique();
        b.Property(x => x.CompanyName).HasMaxLength(200).IsRequired();
        b.Property(x => x.Email).HasColumnType("citext");
        b.Property(x => x.CurrencyCode).HasColumnType("char(3)");
        b.HasOne(x => x.Plan).WithMany().HasForeignKey(x => x.PlanId).OnDelete(DeleteBehavior.SetNull);
    }
}

public sealed class SubscriptionPlanConfiguration : IEntityTypeConfiguration<SubscriptionPlan>
{
    public void Configure(EntityTypeBuilder<SubscriptionPlan> b)
    {
        b.ToTable("subscription_plans", "platform");
        b.HasKey(x => x.Id);
        b.Property(x => x.Code).HasMaxLength(50).IsRequired();
        b.HasIndex(x => x.Code).IsUnique();
        b.Property(x => x.MonthlyPrice).HasPrecision(18,2);
        b.Property(x => x.AnnualPrice).HasPrecision(18,2);
        b.Property(x => x.CurrencyCode).HasColumnType("char(3)");
    }
}

public sealed class TenantSettingsConfiguration : IEntityTypeConfiguration<TenantSettings>
{
    public void Configure(EntityTypeBuilder<TenantSettings> b)
    {
        b.ToTable("tenant_settings", "platform");
        b.HasKey(x => x.Id);
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => x.TenantId).IsUnique();
        b.HasOne(x => x.Tenant).WithOne(x => x.Settings).HasForeignKey<TenantSettings>(x => x.TenantId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class BranchConfiguration : IEntityTypeConfiguration<Branch>
{
    public void Configure(EntityTypeBuilder<Branch> b)
    {
        b.ToTable("branches", "organization");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
        b.Property(x => x.Code).HasMaxLength(50).IsRequired();
        b.Property(x => x.Latitude).HasPrecision(10,7);
        b.Property(x => x.Longitude).HasPrecision(10,7);
    }
}

public sealed class DepartmentConfiguration : IEntityTypeConfiguration<Department>
{
    public void Configure(EntityTypeBuilder<Department> b)
    {
        b.ToTable("departments", "organization");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
            b.HasOne(x => x.ParentDepartment)
            .WithMany(x => x.Children)
            .HasForeignKey(x => new { x.TenantId, x.ParentDepartmentId })
            .HasPrincipalKey(d => new { d.TenantId, d.Id })
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class DesignationConfiguration : IEntityTypeConfiguration<Designation>
{
    public void Configure(EntityTypeBuilder<Designation> b)
    {
        b.ToTable("designations", "organization");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
    }
}

public sealed class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> b)
    {
        b.ToTable("employees", "organization");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.EmployeeCode }).IsUnique();
        b.Property(x => x.EmployeeCode).HasMaxLength(50).IsRequired();
        b.Property(x => x.Email).HasColumnType("citext");
        b.HasOne(x => x.Department)
            .WithMany(x => x.Employees)
            .HasForeignKey(x => new { x.TenantId, x.DepartmentId })
            .HasPrincipalKey(d => new { d.TenantId, d.Id })
            .OnDelete(DeleteBehavior.SetNull);

        b.HasOne(x => x.Designation)
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.DesignationId })
            .HasPrincipalKey(d => new { d.TenantId, d.Id })
            .OnDelete(DeleteBehavior.SetNull);

        b.HasOne(x => x.Branch)
            .WithMany(x => x.Employees)
            .HasForeignKey(x => new { x.TenantId, x.BranchId })
            .HasPrincipalKey(b2 => new { b2.TenantId, b2.Id })
            .OnDelete(DeleteBehavior.SetNull);

        b.HasOne(x => x.Manager)
            .WithMany(x => x.DirectReports)
            .HasForeignKey(x => new { x.TenantId, x.ManagerId })
            .HasPrincipalKey(e => new { e.TenantId, e.Id })
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public sealed class DeviceConfiguration : IEntityTypeConfiguration<Device>
{
    public void Configure(EntityTypeBuilder<Device> b)
    {
        b.ToTable("devices", "device");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.DeviceUuid }).IsUnique();
        b.Property(x => x.DeviceUuid).HasMaxLength(200).IsRequired();
    }
}

public sealed class BiometricProfileConfiguration : IEntityTypeConfiguration<BiometricProfile>
{
    public void Configure(EntityTypeBuilder<BiometricProfile> b)
    {
        b.ToTable("biometric_profiles", "biometric");
        b.HasKey(x => x.Id);
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => x.EmployeeId).IsUnique();
        b.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.EmployeeId })
            .HasPrincipalKey(e => new { e.TenantId, e.Id })
            .OnDelete(DeleteBehavior.Cascade);
        b.Property(x => x.QualityScore).HasPrecision(5,2);
    }
}

public sealed class LivenessSessionConfiguration : IEntityTypeConfiguration<LivenessSession>
{
    public void Configure(EntityTypeBuilder<LivenessSession> b)
    {
        b.ToTable("liveness_sessions", "biometric");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.SessionReference }).IsUnique();
        b.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.EmployeeId })
            .HasPrincipalKey(e => new { e.TenantId, e.Id })
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne<Device>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.DeviceId })
            .HasPrincipalKey(d => new { d.TenantId, d.Id })
            .OnDelete(DeleteBehavior.SetNull);
        b.Property(x => x.LivenessScore).HasPrecision(5,2);
    }
}

public sealed class AttendancePolicyConfiguration : IEntityTypeConfiguration<AttendancePolicy>
{
    public void Configure(EntityTypeBuilder<AttendancePolicy> b)
    {
        b.ToTable("attendance_policies", "attendance");
        b.HasKey(x => x.Id);
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
    }
}

public sealed class LocationConfiguration : IEntityTypeConfiguration<Location>
{
    public void Configure(EntityTypeBuilder<Location> b)
    {
        b.ToTable("locations", "attendance");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.Property(x => x.Latitude).HasPrecision(10,7);
        b.Property(x => x.Longitude).HasPrecision(10,7);
        b.HasOne<Branch>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.BranchId })
            .HasPrincipalKey(b2 => new { b2.TenantId, b2.Id })
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public sealed class GeofenceConfiguration : IEntityTypeConfiguration<Geofence>
{
    public void Configure(EntityTypeBuilder<Geofence> b)
    {
        b.ToTable("geofences", "attendance");
        b.HasKey(x => x.Id);
            b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.Property(x => x.CenterLatitude).HasPrecision(10,7);
        b.Property(x => x.CenterLongitude).HasPrecision(10,7);
        b.HasOne<Location>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.LocationId })
            .HasPrincipalKey(l => new { l.TenantId, l.Id })
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class AttendanceEventConfiguration : IEntityTypeConfiguration<AttendanceEvent>
{
    public void Configure(EntityTypeBuilder<AttendanceEvent> b)
    {
        b.ToTable("attendance_events", "attendance");
        b.HasKey(x => new { x.Id, x.EventTimeUtc });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.Property(x => x.Latitude).HasPrecision(10,7);
        b.Property(x => x.Longitude).HasPrecision(10,7);
        b.Property(x => x.FaceMatchScore).HasPrecision(5,2);
        b.Property(x => x.LivenessScore).HasPrecision(5,2);
        b.Property(x => x.RiskScore).HasPrecision(5,2);
        b.HasIndex(x => new { x.TenantId, x.EmployeeId, x.EventTimeUtc });
        b.HasIndex(x => new { x.TenantId, x.ClientEventId });

        b.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.EmployeeId })
            .HasPrincipalKey(e => new { e.TenantId, e.Id })
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne<Device>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.DeviceId })
            .HasPrincipalKey(d => new { d.TenantId, d.Id })
            .OnDelete(DeleteBehavior.SetNull);

        b.HasOne<Location>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.LocationId })
            .HasPrincipalKey(l => new { l.TenantId, l.Id })
            .OnDelete(DeleteBehavior.SetNull);

        b.HasOne<Geofence>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.GeofenceId })
            .HasPrincipalKey(g => new { g.TenantId, g.Id })
            .OnDelete(DeleteBehavior.SetNull);

        b.HasOne<LivenessSession>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.LivenessSessionId })
            .HasPrincipalKey(ls => new { ls.TenantId, ls.Id })
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public sealed class DailyAttendanceConfiguration : IEntityTypeConfiguration<DailyAttendance>
{
    public void Configure(EntityTypeBuilder<DailyAttendance> b)
    {
        b.ToTable("daily_attendances", "attendance");
        b.HasKey(x => x.Id);
        b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.EmployeeId, x.AttendanceDate }).IsUnique();
        b.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.EmployeeId })
            .HasPrincipalKey(e => new { e.TenantId, e.Id })
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class PayrollGroupConfiguration : IEntityTypeConfiguration<PayrollGroup>
{
    public void Configure(EntityTypeBuilder<PayrollGroup> b)
    {
        b.ToTable("payroll_groups", "payroll");
        b.HasKey(x => x.Id);
        b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
    }
}

public sealed class SalaryComponentConfiguration : IEntityTypeConfiguration<SalaryComponent>
{
    public void Configure(EntityTypeBuilder<SalaryComponent> b)
    {
        b.ToTable("salary_components", "payroll");
        b.HasKey(x => x.Id);
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
        b.Property(x => x.FixedAmount).HasPrecision(18,2);
        b.Property(x => x.Percentage).HasPrecision(8,4);
    }
}

public sealed class SalaryStructureConfiguration : IEntityTypeConfiguration<SalaryStructure>
{
    public void Configure(EntityTypeBuilder<SalaryStructure> b)
    {
        b.ToTable("salary_structures", "payroll");
        b.HasKey(x => x.Id);
        b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
    }
}

public sealed class EmployeeSalaryStructureConfiguration : IEntityTypeConfiguration<EmployeeSalaryStructure>
{
    public void Configure(EntityTypeBuilder<EmployeeSalaryStructure> b)
    {
        b.ToTable("employee_salary_structures", "payroll");
        b.HasKey(x => x.Id);
        b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.Property(x => x.GrossSalary).HasPrecision(18,2);
        b.Property(x => x.Ctc).HasPrecision(18,2);
        b.Property(x => x.CurrencyCode).HasColumnType("char(3)");
        b.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.EmployeeId })
            .HasPrincipalKey(e => new { e.TenantId, e.Id })
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne<SalaryStructure>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.SalaryStructureId })
            .HasPrincipalKey(s => new { s.TenantId, s.Id })
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class PayrollRunConfiguration : IEntityTypeConfiguration<PayrollRun>
{
    public void Configure(EntityTypeBuilder<PayrollRun> b)
    {
        b.ToTable("payroll_runs", "payroll");
        b.HasKey(x => x.Id);
        b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.PayrollGroupId, x.Year, x.Month }).IsUnique();
        b.Property(x => x.TotalGross).HasPrecision(18,2);
        b.Property(x => x.TotalDeductions).HasPrecision(18,2);
        b.Property(x => x.TotalNet).HasPrecision(18,2);
        b.HasOne<PayrollGroup>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.PayrollGroupId })
            .HasPrincipalKey(p => new { p.TenantId, p.Id })
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class PayrollEntryConfiguration : IEntityTypeConfiguration<PayrollEntry>
{
    public void Configure(EntityTypeBuilder<PayrollEntry> b)
    {
        b.ToTable("payroll_entries", "payroll");
        b.HasKey(x => x.Id);
        b.HasAlternateKey(x => new { x.TenantId, x.Id });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.PayrollRunId, x.EmployeeId }).IsUnique();
        b.Property(x => x.GrossEarnings).HasPrecision(18,2);
        b.Property(x => x.TotalDeductions).HasPrecision(18,2);
        b.Property(x => x.NetSalary).HasPrecision(18,2);
        b.HasOne<PayrollRun>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.PayrollRunId })
            .HasPrincipalKey(pr => new { pr.TenantId, pr.Id })
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(x => new { x.TenantId, x.EmployeeId })
            .HasPrincipalKey(e => new { e.TenantId, e.Id })
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class ApplicationUserConfiguration : IEntityTypeConfiguration<ApplicationUser>
{
    public void Configure(EntityTypeBuilder<ApplicationUser> b)
    {
        b.ToTable("application_users", "security");
        b.HasKey(x => x.Id);
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => x.IdentityUserId).IsUnique();
        b.Property(x => x.Username).HasColumnType("citext").IsRequired();
    }
}

public sealed class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> b)
    {
        b.ToTable("roles", "security");
        b.HasKey(x => x.Id);
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
        b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
    }
}

public sealed class PermissionConfiguration : IEntityTypeConfiguration<Permission>
{
    public void Configure(EntityTypeBuilder<Permission> b)
    {
        b.ToTable("permissions", "security");
        b.HasKey(x => x.Id);
        b.HasIndex(x => x.Code).IsUnique();
    }
}

public sealed class UserRoleConfiguration : IEntityTypeConfiguration<UserRole>
{
    public void Configure(EntityTypeBuilder<UserRole> b)
    {
        b.ToTable("user_roles", "security");
        b.HasKey(x => new { x.UserId, x.RoleId });
        b.Property(x => x.TenantId).HasColumnName("tenant_id");
    }
}

public sealed class RolePermissionConfiguration : IEntityTypeConfiguration<RolePermission>
{
    public void Configure(EntityTypeBuilder<RolePermission> b)
    {
        b.ToTable("role_permissions", "security");
        b.HasKey(x => new { x.RoleId, x.PermissionId });
    }
}
