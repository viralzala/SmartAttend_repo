using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartAttend.Database.Data;
using SmartAttend.Database.Entities;
using SmartAttend.Database.Constants;

namespace SmartAttend.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AttendanceController : ControllerBase
{
    private readonly SmartAttendDbContext _db;
    public AttendanceController(SmartAttendDbContext db) => _db = db;

    [HttpGet("today")]
    public async Task<IActionResult> Today([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var todayStart = new DateTimeOffset(DateTime.UtcNow.Date, TimeSpan.Zero);
        var tomorrowStart = todayStart.AddDays(1);

        var q = _db.AttendanceEvents.AsNoTracking()
            .Where(a => a.EventTimeUtc >= todayStart && a.EventTimeUtc < tomorrowStart);

        var total = await q.CountAsync();
        var items = await q.OrderByDescending(a => a.EventTimeUtc).Skip((page - 1) * pageSize).Take(pageSize)
            .Select(a => new AttendanceEventDto
            {
                Id = a.Id,
                EmployeeId = a.EmployeeId,
                EventType = a.EventType,
                EventTimeUtc = a.EventTimeUtc,
                EventTimeLocal = a.EventTimeLocal,
                AttendanceMethod = a.AttendanceMethod,
                Result = a.Result,
                FailureReason = a.FailureReason,
                OfflineEvent = a.OfflineEvent,
                LocationId = a.LocationId,
                GeofenceId = a.GeofenceId,
                Latitude = a.Latitude,
                Longitude = a.Longitude,
                GpsAccuracyMeters = a.GpsAccuracyMeters,
                FaceMatchScore = a.FaceMatchScore,
                LivenessScore = a.LivenessScore,
                RiskScore = a.RiskScore,
                DeviceId = a.DeviceId
            })
            .ToListAsync();

        return Ok(new { items, page, pageSize, total });
    }
}

public sealed class AttendanceEventDto
{
    public Guid Id { get; set; }
    public Guid EmployeeId { get; set; }
    public AttendanceEventType EventType { get; set; }
    public DateTimeOffset EventTimeUtc { get; set; }
    public DateTime EventTimeLocal { get; set; }
    public AttendanceMethod AttendanceMethod { get; set; }
    public VerificationResult Result { get; set; }
    public string? FailureReason { get; set; }
    public bool OfflineEvent { get; set; }
    public Guid? LocationId { get; set; }
    public Guid? GeofenceId { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    public decimal? GpsAccuracyMeters { get; set; }
    public decimal? FaceMatchScore { get; set; }
    public decimal? LivenessScore { get; set; }
    public decimal? RiskScore { get; set; }
    public Guid? DeviceId { get; set; }
}
