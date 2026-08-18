using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartAttend.Database.Data;

namespace SmartAttend.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DevicesController : ControllerBase
{
    private readonly SmartAttendDbContext _db;
    public DevicesController(SmartAttendDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await _db.Devices.AsNoTracking().Select(d => new { d.Id, d.DeviceUuid, d.Platform, d.LastSeenAt }).ToListAsync());
}
