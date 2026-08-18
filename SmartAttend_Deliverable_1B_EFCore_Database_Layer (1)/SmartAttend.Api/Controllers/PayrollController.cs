using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartAttend.Database.Data;

namespace SmartAttend.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PayrollController : ControllerBase
{
    private readonly SmartAttendDbContext _db;
    public PayrollController(SmartAttendDbContext db) => _db = db;

    [HttpGet("summary")]
    public async Task<IActionResult> Summary()
    {
        var runs = await _db.PayrollRuns.AsNoTracking().CountAsync();
        var entries = await _db.PayrollEntries.AsNoTracking().CountAsync();
        return Ok(new { runs, entries });
    }
}
