namespace SmartAttend.Database.Entities;

public sealed class Device
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public string DeviceUuid { get; set; } = null!;
    public string Platform { get; set; } = "ANDROID";
    public string? Manufacturer { get; set; }
    public string? Model { get; set; }
    public string? AndroidVersion { get; set; }
    public string? AppVersion { get; set; }
    public string? DeviceName { get; set; }
    public bool IsKiosk { get; set; }
    public bool IsTrusted { get; set; }
    public bool IsBlocked { get; set; }
    public DateTimeOffset? LastSeenAt { get; set; }
}

public sealed class BiometricProfile
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid EmployeeId { get; set; }
    public string Provider { get; set; } = null!;
    public string? ProviderReference { get; set; }
    public string? TemplateVersion { get; set; }
    public decimal? QualityScore { get; set; }
    public string Status { get; set; } = "PENDING";
    public DateTimeOffset? EnrolledAt { get; set; }
    public DateTimeOffset? LastVerifiedAt { get; set; }
}

public sealed class LivenessSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid EmployeeId { get; set; }
    public Guid? DeviceId { get; set; }
    public string SessionReference { get; set; } = null!;
    public string ChallengeType { get; set; } = null!;
    public string? ChallengeInstruction { get; set; }
    public DateTimeOffset StartedAt { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public decimal? LivenessScore { get; set; }
    public string Result { get; set; } = "PENDING";
    public string? FailureReason { get; set; }
}
