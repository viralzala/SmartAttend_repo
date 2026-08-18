using SmartAttend.Database.Constants;

namespace SmartAttend.Database.Entities;

public sealed class AttendancePolicy
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public string Name { get; set; } = null!;
    public int GraceInMinutes { get; set; } = 10;
    public int GraceOutMinutes { get; set; } = 10;
    public int MinimumFullDayMinutes { get; set; } = 480;
    public int MinimumHalfDayMinutes { get; set; } = 240;
    public bool OvertimeEnabled { get; set; } = true;
    public bool RequireGps { get; set; } = true;
    public bool RequireFace { get; set; } = true;
    public bool RequireLiveness { get; set; } = true;
    public bool RequireDeviceIntegrity { get; set; } = true;
    public bool AllowOffline { get; set; } = true;
    public bool IsActive { get; set; } = true;
}

public sealed class Location
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid? BranchId { get; set; }
    public string Name { get; set; } = null!;
    public string? Address { get; set; }
    public decimal Latitude { get; set; }
    public decimal Longitude { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class Geofence
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid LocationId { get; set; }
    public string Name { get; set; } = null!;
    public decimal CenterLatitude { get; set; }
    public decimal CenterLongitude { get; set; }
    public int RadiusMeters { get; set; } = 150;
    public bool IsActive { get; set; } = true;
}

public sealed class AttendanceEvent
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid EmployeeId { get; set; }
    public Guid? DeviceId { get; set; }
    public AttendanceEventType EventType { get; set; }
    public DateTimeOffset EventTimeUtc { get; set; }
    public DateTime EventTimeLocal { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    public decimal? GpsAccuracyMeters { get; set; }
    public Guid? LocationId { get; set; }
    public Guid? GeofenceId { get; set; }
    public AttendanceMethod AttendanceMethod { get; set; }
    public Guid? LivenessSessionId { get; set; }
    public Guid? FaceVerificationId { get; set; }
    public decimal? FaceMatchScore { get; set; }
    public decimal? LivenessScore { get; set; }
    public decimal? RiskScore { get; set; }
    public VerificationResult Result { get; set; }
    public string? FailureReason { get; set; }
    public bool OfflineEvent { get; set; }
    public Guid? ClientEventId { get; set; }
}

public sealed class DailyAttendance
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid EmployeeId { get; set; }
    public DateOnly AttendanceDate { get; set; }
    public Guid? ShiftId { get; set; }
    public DateTimeOffset? FirstIn { get; set; }
    public DateTimeOffset? LastOut { get; set; }
    public int BreakMinutes { get; set; }
    public int WorkingMinutes { get; set; }
    public int OvertimeMinutes { get; set; }
    public int LateMinutes { get; set; }
    public int EarlyExitMinutes { get; set; }
    public string Status { get; set; } = null!;
    public bool IsRegularized { get; set; }
    public bool IsLocked { get; set; }
}
