using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Services;

namespace SmartAttend.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _svc;
    public DashboardController(IDashboardService svc) => _svc = svc;

    [HttpGet("today")]
    public async Task<IActionResult> Today()
    {
        // Tenant comes from DbContext global filters
        var result = await _svc.GetTodayAsync(null);
        return Ok(result);
    }
}
