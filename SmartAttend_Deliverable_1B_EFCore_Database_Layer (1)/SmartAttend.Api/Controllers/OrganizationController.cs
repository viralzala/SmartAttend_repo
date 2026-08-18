using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartAttend.Database.Data;

namespace SmartAttend.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrganizationController : ControllerBase
{
    private readonly SmartAttendDbContext _db;
    public OrganizationController(SmartAttendDbContext db) => _db = db;

    [HttpGet("branches")]
    public async Task<IActionResult> GetBranches() => Ok(await _db.Branches.AsNoTracking().Select(b => new { b.Id, b.Code, b.Name }).ToListAsync());

    [HttpGet("departments")]
    public async Task<IActionResult> GetDepartments() => Ok(await _db.Departments.AsNoTracking().Select(d => new { d.Id, d.Code, d.Name }).ToListAsync());

    [HttpGet("designations")]
    public async Task<IActionResult> GetDesignations() => Ok(await _db.Designations.AsNoTracking().Select(d => new { d.Id, d.Code, d.Name }).ToListAsync());
}
