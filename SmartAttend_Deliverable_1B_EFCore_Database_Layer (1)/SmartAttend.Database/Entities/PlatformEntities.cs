using SmartAttend.Database.Constants;

namespace SmartAttend.Database.Entities;

public sealed class SubscriptionPlan
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Code { get; set; } = null!;
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public decimal MonthlyPrice { get; set; }
    public decimal AnnualPrice { get; set; }
    public string CurrencyCode { get; set; } = "INR";
    public int? MaxEmployees { get; set; }
    public int? MaxBranches { get; set; }
    public int? MaxDevices { get; set; }
    public bool HasFaceAttendance { get; set; } = true;
    public bool HasLiveness { get; set; } = true;
    public bool HasPayroll { get; set; } = true;
    public bool HasGps { get; set; } = true;
    public bool HasApiAccess { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class Tenant
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TenantCode { get; set; } = null!;
    public string CompanyName { get; set; } = null!;
    public string? LegalName { get; set; }
    public string? DisplayName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string CountryCode { get; set; } = "IN";
    public string CurrencyCode { get; set; } = "INR";
    public string TimeZone { get; set; } = "Asia/Kolkata";
    public TenantStatus Status { get; set; } = TenantStatus.Trial;
    public Guid? PlanId { get; set; }
    public SubscriptionPlan? Plan { get; set; }
    public DateOnly? SubscriptionStartDate { get; set; }
    public DateOnly? SubscriptionEndDate { get; set; }
    public TenantSettings? Settings { get; set; }
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}

public sealed class TenantSettings
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;
    public string DefaultAttendanceMethod { get; set; } = "FACE_LIVENESS";
    public bool RequireGps { get; set; } = true;
    public bool RequireFace { get; set; } = true;
    public bool RequireLiveness { get; set; } = true;
    public bool RequireDeviceIntegrity { get; set; } = true;
    public bool AllowOfflineAttendance { get; set; } = true;
    public int DefaultGeofenceRadius { get; set; } = 150;
    public int DefaultGraceMinutes { get; set; } = 10;
    public int PayrollDay { get; set; } = 30;
    public string DefaultCurrency { get; set; } = "INR";
    public string DefaultLanguage { get; set; } = "en-IN";
}
